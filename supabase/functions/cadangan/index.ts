// Mencadangkan isi database ke wadah tertutup "cadangan", dan memulihkannya.
// Harian dipanggil database. Sisanya hanya bisa oleh pemilik utama.
const URL_DASAR = Deno.env.get("SUPABASE_URL")!;
const LAYANAN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const UMUM = Deno.env.get("SUPABASE_ANON_KEY")!;
const SIMPAN_HARIAN = 14;
const SIMPAN_BULANAN = 12;
const SIMPAN_LAIN = 10;

type Catatan = {
  id: string;
  berkas: string;
  sidik: string;
  jenis: string;
  dibuat_pada: string;
};

const minta = async (jalur: string, opsi: RequestInit = {}) => {
  const res = await fetch(`${URL_DASAR}${jalur}`, {
    ...opsi,
    headers: {
      apikey: LAYANAN,
      Authorization: `Bearer ${LAYANAN}`,
      "Content-Type": "application/json",
      ...opsi.headers,
    },
  });
  if (!res.ok)
    throw new Error(`${jalur.split("?")[0]} ${res.status} ${await res.text()}`);
  return res;
};
const rpc = async (nama: string, isi = {}) => {
  const res = await minta(`/rest/v1/rpc/${nama}`, {
    method: "POST",
    body: JSON.stringify(isi),
  });
  return res.status === 204 ? null : await res.json();
};
const daftar = async (): Promise<Catatan[]> =>
  (
    await minta(
      "/rest/v1/cadangan?select=id,berkas,sidik,jenis,dibuat_pada&order=dibuat_pada.desc",
    )
  ).json();

const alir = async (data: BodyInit, lewat: ReadableWritablePair) =>
  new Uint8Array(
    await new Response(
      new Response(data).body!.pipeThrough(lewat),
    ).arrayBuffer(),
  );

async function rapikan() {
  const semua = await daftar();
  const pakai = new Set<string>();
  const harian = semua.filter((c) => c.jenis === "harian");
  harian.slice(0, SIMPAN_HARIAN).forEach((c) => pakai.add(c.id));
  // Satu per bulan, yang paling akhir di bulan itu
  const bulan = new Map<string, string>();
  harian.forEach((c) => {
    const b = c.dibuat_pada.slice(0, 7);
    if (!bulan.has(b)) bulan.set(b, c.id);
  });
  [...bulan.values()].slice(0, SIMPAN_BULANAN).forEach((id) => pakai.add(id));
  semua
    .filter((c) => c.jenis !== "harian")
    .slice(0, SIMPAN_LAIN)
    .forEach((c) => pakai.add(c.id));
  const buang = semua.filter((c) => !pakai.has(c.id));
  if (!buang.length) return;
  await minta("/storage/v1/object/cadangan", {
    method: "DELETE",
    body: JSON.stringify({ prefixes: buang.map((c) => c.berkas) }),
  });
  await minta(`/rest/v1/cadangan?id=in.(${buang.map((c) => c.id).join(",")})`, {
    method: "DELETE",
  });
}

async function cadangkan(jenis: string) {
  const isi = await rpc("sistem_cadangan_isi");
  const mentah = JSON.stringify(isi);
  const sidik = [
    ...new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(mentah)),
    ),
  ]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const [akhir] = await daftar();
  const sekarang = new Date().toISOString();
  // Tidak ada yang berubah: cukup dicatat sudah dicek, tidak menambah berkas
  if (akhir?.sidik === sidik) {
    await minta(`/rest/v1/cadangan?id=eq.${akhir.id}`, {
      method: "PATCH",
      body: JSON.stringify({ dicek_pada: sekarang }),
    });
    return { ok: true, sama: true };
  }
  const padat = await alir(
    JSON.stringify({ dibuat: sekarang, ...isi }),
    new CompressionStream("gzip"),
  );
  const berkas = `reka-${sekarang.slice(0, 19).replaceAll(":", "")}-${crypto.randomUUID().slice(0, 8)}.json.gz`;
  await minta(`/storage/v1/object/cadangan/${berkas}`, {
    method: "POST",
    headers: { "Content-Type": "application/gzip" },
    body: padat,
  });
  // Dibaca ulang, supaya cadangan yang rusak tidak dianggap berhasil
  const cek = await buka(berkas);
  if (Object.keys(cek.data).length !== Object.keys(isi.data).length)
    throw new Error("cadangan tidak utuh");
  await minta("/rest/v1/cadangan", {
    method: "POST",
    body: JSON.stringify({
      berkas,
      sidik,
      jenis,
      ukuran: padat.length,
      isi: Object.fromEntries(
        Object.entries(isi.data).map(([k, v]) => [k, (v as unknown[]).length]),
      ),
    }),
  });
  await rapikan();
  return { ok: true };
}

async function buka(berkas: string) {
  const res = await minta(`/storage/v1/object/cadangan/${berkas}`);
  return JSON.parse(
    new TextDecoder().decode(
      await alir(await res.arrayBuffer(), new DecompressionStream("gzip")),
    ),
  );
}

const pemilik = async (token: string) => {
  const res = await fetch(`${URL_DASAR}/rest/v1/rpc/get_my_access`, {
    method: "POST",
    headers: {
      apikey: UMUM,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: "{}",
  });
  const a = res.ok ? (await res.json())?.[0] : null;
  return (
    a?.role === "ADMIN" &&
    a.is_primary_admin === true &&
    a.account_status === "active"
  );
};

Deno.serve(async (req) => {
  if (req.method !== "POST")
    return Response.json({ kode: "metode" }, { status: 405 });
  const rahasia = req.headers.get("x-reka-rahasia");
  if (rahasia) {
    if (!(await rpc("sistem_cocok", { p_rahasia: rahasia })))
      return Response.json({ kode: "ditolak" }, { status: 403 });
    try {
      return Response.json(await cadangkan("harian"));
    } catch (e) {
      console.error("Cadangan harian gagal:", e);
      await rpc("sistem_cadangan_gagal", { p_pesan: "gagal" });
      return Response.json({ kode: "gagal" }, { status: 500 });
    }
  }
  const token = req.headers.get("Authorization")?.replace(/^Bearer /, "");
  if (!token || !(await pemilik(token)))
    return Response.json({ kode: "ditolak" }, { status: 403 });
  const { tindakan, id, mode } = await req.json().catch(() => ({}));
  try {
    if (tindakan === "sekarang")
      return Response.json(await cadangkan("manual"));
    if (tindakan === "pulih" && ["hilang", "timpa"].includes(mode)) {
      const c = (await daftar()).find((x) => x.id === id);
      if (!c) return Response.json({ kode: "tidak_ada" }, { status: 404 });
      const { data } = await buka(c.berkas);
      // Keadaan sekarang disimpan dulu, jadi pemulihan bisa dibatalkan
      await cadangkan("sebelum_pulih");
      const hasil = await rpc("sistem_cadangan_pulih", {
        p_data: data,
        p_mode: mode,
      });
      return Response.json({ ok: true, ...hasil });
    }
  } catch (e) {
    console.error("Cadangan gagal:", e);
    return Response.json({ kode: "gagal" }, { status: 500 });
  }
  return Response.json({ kode: "isian" }, { status: 400 });
});
