// Menghubungkan RekaBooth, pesan suara, dan GaleryManten ke Google Drive pelanggan. Berjalan di Supabase karena
// memakai kunci layanan dan Client secret Google, jadi keduanya tidak pernah ada
// di website. Dua pemakai: pemilik undangan yang menyambungkan atau memutus
// Drive, dan tamu yang mengirim foto atau suara (tanpa login).
const URL_DASAR = Deno.env.get("SUPABASE_URL")!;
const LAYANAN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const UMUM = Deno.env.get("SUPABASE_ANON_KEY")!;
const RAHASIA_GOOGLE = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";

const IZIN = "https://www.googleapis.com/auth/drive.file";
const API = "https://www.googleapis.com/drive/v3";
const FOLDER = "application/vnd.google-apps.folder";
const BERKAS_MAKS = 4 * 1024 * 1024;
// Foto RekaBooth masuk ke folder utama, yang lain punya folder sendiri di dalamnya
const ANAK: Record<string, string> = {
  suara: "Pesan suara",
  galeri: "Foto dari tamu",
};
const SUARA_MAKS = 65;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST",
  "Access-Control-Max-Age": "86400",
};
const jawab = (kode: string, isi = {}, status = 200) =>
  Response.json({ kode, ...isi }, { status, headers: CORS });

class Galat extends Error {
  constructor(
    public kode: string,
    public status = 0,
  ) {
    super(kode);
  }
}

// token kosong berarti memakai kunci layanan
async function basis(jalur: string, isi?: unknown, token?: string) {
  const res = await fetch(`${URL_DASAR}/rest/v1/${jalur}`, {
    method: isi === undefined ? "GET" : "POST",
    headers: {
      apikey: token ? UMUM : LAYANAN,
      Authorization: `Bearer ${token ?? LAYANAN}`,
      "Content-Type": "application/json",
    },
    body: isi === undefined ? undefined : JSON.stringify(isi),
  });
  if (!res.ok) throw new Galat("gagal", res.status);
  return res.status === 204 ? null : await res.json().catch(() => null);
}

async function idGoogle() {
  const [atur] = await basis("pengaturan?select=google_client_id");
  if (!atur?.google_client_id || !RAHASIA_GOOGLE) throw new Galat("belum_siap");
  return atur.google_client_id as string;
}

async function tukar(isian: Record<string, string>) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: await idGoogle(),
      client_secret: RAHASIA_GOOGLE,
      ...isian,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  console.error("Google menolak token:", data.error);
  throw new Galat(data.error === "invalid_grant" ? "putus" : "gagal");
}

async function google(url: string, akses: string, opsi: RequestInit = {}) {
  const res = await fetch(url, {
    ...opsi,
    headers: { ...opsi.headers, Authorization: `Bearer ${akses}` },
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  const sebab = data.error?.errors?.[0]?.reason ?? "";
  console.error("Google Drive menolak:", res.status, sebab);
  throw new Galat(
    sebab === "storageQuotaExceeded" ? "penuh" : "gagal",
    res.status,
  );
}

async function siapkanFolder(akses: string, nama: string, induk?: string) {
  const kutip = nama.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  const cari = new URLSearchParams({
    q: `name = '${kutip}' and mimeType = '${FOLDER}' and trashed = false${induk ? ` and '${induk}' in parents` : ""}`,
    fields: "files(id)",
  });
  const ada = await google(`${API}/files?${cari}`, akses);
  if (ada.files?.[0]) return ada.files[0].id as string;
  const baru = await google(`${API}/files?fields=id`, akses, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: nama,
      mimeType: FOLDER,
      ...(induk && { parents: [induk] }),
    }),
  });
  return baru.id as string;
}

/* Pemilik undangan */

async function pemilik(req: Request) {
  const token = req.headers.get("Authorization")?.replace(/^Bearer /, "");
  if (!token) return jawab("ditolak", {}, 401);
  const isi = await req.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/.test(isi.undangan ?? ""))
    return jawab("isian", {}, 400);
  // Database hanya menjawab kalau undangannya memang milik si pemanggil
  const data = await basis(
    "rpc/data_booth",
    { p_undangan: isi.undangan },
    token,
  );
  if (!data) return jawab("ditolak", {}, 403);

  if (isi.tindakan === "putus") {
    await basis("rpc/drive_putus", { p_undangan: data.id, p_hapus: true });
    return jawab("ok");
  }
  if (isi.tindakan !== "sambung") return jawab("isian", {}, 400);

  const izin = await tukar({
    grant_type: "authorization_code",
    code: String(isi.code ?? ""),
    code_verifier: String(isi.verifier ?? ""),
    redirect_uri: String(isi.kembali ?? ""),
  });
  if (
    !String(izin.scope ?? "")
      .split(" ")
      .includes(IZIN)
  )
    return jawab("izin");
  if (!izin.refresh_token) return jawab("gagal");
  const { user } = await google(
    `${API}/about?fields=user(emailAddress)`,
    izin.access_token,
  );
  const folder = await siapkanFolder(
    izin.access_token,
    `Pernikahan ${data.wanita} & ${data.pria}`,
  );
  await basis("rpc/drive_simpan", {
    p_undangan: data.id,
    p_token: izin.refresh_token,
    p_email: user?.emailAddress ?? "",
    p_folder: folder,
  });
  akses.delete(data.id);
  return jawab("ok");
}

/* Tamu */

// Izin sementara dari Google berlaku satu jam, jadi dipakai ulang
const akses = new Map<
  string,
  { token: string; asal: string; sampai: number }
>();

async function izinSementara(undangan: string, segar: string) {
  const lama = akses.get(undangan);
  if (lama && lama.asal === segar && lama.sampai > Date.now())
    return lama.token;
  const baru = await tukar({
    grant_type: "refresh_token",
    refresh_token: segar,
  });
  akses.set(undangan, {
    token: baru.access_token,
    asal: segar,
    sampai: Date.now() + (Number(baru.expires_in) - 120) * 1000,
  });
  return baru.access_token as string;
}

function kirim(
  token: string,
  folder: string,
  nama: string,
  tipe: string,
  isi: Uint8Array,
) {
  const batas = `reka-${crypto.randomUUID()}`;
  const keterangan = JSON.stringify({ name: nama, parents: [folder] });
  return google(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",
    token,
    {
      method: "POST",
      headers: { "Content-Type": `multipart/related; boundary=${batas}` },
      body: new Blob([
        `--${batas}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${keterangan}\r\n--${batas}\r\nContent-Type: ${tipe}\r\n\r\n`,
        isi,
        `\r\n--${batas}--`,
      ]),
    },
  );
}

const rapikanNama = (teks: string) =>
  teks
    // deno-lint-ignore no-control-regex
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60)
    .trim();

// Mengenali file dari isinya, bukan dari namanya. Hasilnya null kalau bukan JPG
// atau rekaman WAV yang wajar.
function kenali(isi: Uint8Array, jenis: string) {
  if (jenis !== "suara")
    return isi[0] === 0xff && isi[1] === 0xd8 && isi[2] === 0xff
      ? { tipe: "image/jpeg", detik: 0 }
      : null;
  if (isi.length < 1000) return null;
  const huruf = (dari: number) =>
    String.fromCharCode(...isi.slice(dari, dari + 4));
  if (huruf(0) !== "RIFF" || huruf(8) !== "WAVE") return null;
  const perDetik = new DataView(isi.buffer).getUint32(28, true);
  const detik = Math.round((isi.length - 44) / perDetik);
  return perDetik > 0 && detik <= SUARA_MAKS
    ? { tipe: "audio/wav", detik }
    : null;
}

// Beberapa foto pertama sering datang bersamaan. Foldernya cukup dibuat sekali.
const menyiapkan = new Map<string, Promise<string>>();

async function tamu(req: Request, url: URL) {
  // Untuk galeri, slug berisi kode QR-nya
  const slug = url.searchParams.get("slug") ?? "";
  const minta = url.searchParams.get("jenis") ?? "";
  const jenis = Object.hasOwn(ANAK, minta) ? minta : "foto";
  const galeri = jenis === "galeri";
  const nama = rapikanNama(url.searchParams.get("nama") ?? "");
  if (!/^[a-z0-9-]{3,60}$/.test(slug) || !nama) return jawab("isian", {}, 400);
  if (Number(req.headers.get("content-length") ?? 0) > BERKAS_MAKS)
    return jawab("besar", {}, 413);
  const isi = new Uint8Array(await req.arrayBuffer());
  if (isi.length > BERKAS_MAKS) return jawab("besar", {}, 413);
  const berkas = kenali(isi, jenis);
  if (!berkas) return jawab("isian", {}, 400);

  const t = galeri
    ? await basis("rpc/drive_galeri", { p_kode: slug, p_nama: nama })
    : await basis("rpc/drive_tamu", {
        p_slug: slug,
        p_nama: nama,
        p_jenis: jenis,
        p_detik: berkas.detik,
      });
  if (t.hasil !== "ok") return jawab(t.hasil);
  try {
    const token = await izinSementara(t.undangan, t.token);
    const kirimKe = (folder: string) =>
      kirim(token, folder, t.nama, berkas.tipe, isi);
    // Folder yang belum ada, atau dihapus pemiliknya, dibuatkan lagi
    const buat = async () => {
      const utama = await siapkanFolder(token, t.acara);
      const anak = ANAK[jenis]
        ? await siapkanFolder(token, ANAK[jenis], utama)
        : null;
      if (galeri)
        await basis("rpc/drive_folder_galeri", {
          p_undangan: t.undangan,
          p_folder: utama,
          p_galeri: anak,
        });
      else
        await basis("rpc/drive_folder", {
          p_undangan: t.undangan,
          p_folder: utama,
          p_suara: anak,
        });
      return anak ?? utama;
    };
    const siapkan = () => {
      const kunci = `${t.undangan} ${jenis}`;
      const sedang = menyiapkan.get(kunci);
      if (sedang) return sedang;
      const baru = buat().finally(() => menyiapkan.delete(kunci));
      menyiapkan.set(kunci, baru);
      return baru;
    };
    let hasil;
    try {
      hasil = await kirimKe(
        (ANAK[jenis] ? t[`folder_${jenis}`] : t.folder) ?? (await siapkan()),
      );
    } catch (e) {
      if (!(e instanceof Galat) || e.status !== 404) throw e;
      hasil = await kirimKe(await siapkan());
    }
    await basis("rpc/drive_selesai", {
      p_jenis: jenis,
      p_berkas: t.berkas,
      p_drive: hasil.id,
    });
    return jawab("ok", { nama: t.nama });
  } catch (e) {
    await basis("rpc/drive_selesai", {
      p_jenis: jenis,
      p_berkas: t.berkas,
      p_drive: null,
    });
    if (e instanceof Galat && (e.kode === "putus" || e.status === 401)) {
      akses.delete(t.undangan);
      if (e.kode === "putus")
        await basis("rpc/drive_putus", {
          p_undangan: t.undangan,
          p_hapus: false,
        });
    }
    throw e;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return jawab("metode", {}, 405);
  const url = new URL(req.url);
  try {
    return url.searchParams.has("slug")
      ? await tamu(req, url)
      : await pemilik(req);
  } catch (e) {
    if (!(e instanceof Galat)) console.error(e);
    return jawab(e instanceof Galat ? e.kode : "gagal");
  }
});
