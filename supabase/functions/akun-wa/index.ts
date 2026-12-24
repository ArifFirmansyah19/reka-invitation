// Masuk dan ganti kata sandi lewat nomor WhatsApp. Berjalan di Supabase karena
// perlu kunci layanan untuk mencari pemilik nomor. Alamat email pemiliknya
// tidak pernah dikirim ke luar.
//
// Kode dikirim kalau salah satu pengirim ini sudah diisi di Edge Functions,
// Secrets:
//   Fonnte          : WA_TOKEN
//   WhatsApp resmi  : WA_TOKEN, WA_NOMOR_ID, WA_TEMPLATE (jenis Authentication)
const URL_DASAR = Deno.env.get("SUPABASE_URL")!;
const LAYANAN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const UMUM = Deno.env.get("SUPABASE_ANON_KEY")!;
const WA_TOKEN = Deno.env.get("WA_TOKEN") ?? "";
const WA_NOMOR_ID = Deno.env.get("WA_NOMOR_ID") ?? "";
const WA_TEMPLATE = Deno.env.get("WA_TEMPLATE") ?? "";

const jawab = (isi: unknown) => Response.json(isi);
const HARI = 86400;

const ambil = async (
  jalur: string,
  isi: unknown,
  kunci: string,
  metode = "POST",
) => {
  const res = await fetch(`${URL_DASAR}${jalur}`, {
    method: metode,
    headers: {
      apikey: kunci,
      Authorization: `Bearer ${kunci}`,
      "Content-Type": "application/json",
    },
    body: isi === undefined ? undefined : JSON.stringify(isi),
    signal: AbortSignal.timeout(12000),
  });
  return { ok: res.ok, data: await res.json().catch(() => null) };
};

const rpc = async (nama: string, isi: unknown) => {
  const { ok, data } = await ambil(`/rest/v1/rpc/${nama}`, isi, LAYANAN);
  if (!ok) throw new Error(`${nama}: ${data?.message}`);
  return data;
};
const boleh = (p_kunci: string, p_maks: number, p_detik: number) =>
  rpc("wa_batas", { p_kunci, p_maks, p_detik });

type Akun = { id: string; email: string; sah: boolean; admin: boolean };
const cariAkun = async (p_nomor: string): Promise<Akun | undefined> =>
  (await rpc("wa_akun", { p_nomor }))[0];

// Yang disimpan hanya sidik kodenya, terikat ke nomor dan tujuannya
const sidik = async (tujuan: string, nomor: string, kode: string) => {
  const kunci = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(LAYANAN),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const hasil = await crypto.subtle.sign(
    "HMAC",
    kunci,
    new TextEncoder().encode(`${tujuan}|${nomor}|${kode}`),
  );
  return Array.from(new Uint8Array(hasil), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
};

const buatKode = () => {
  // Angka di ujung dibuang supaya semua kode sama peluangnya
  const n = new Uint32Array(1);
  do crypto.getRandomValues(n);
  while (n[0] >= 4294000000);
  return String(n[0] % 1000000).padStart(6, "0");
};

const kirimWa = async (nomor: string, kode: string) => {
  const res = WA_NOMOR_ID
    ? await fetch(`https://graph.facebook.com/v23.0/${WA_NOMOR_ID}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${WA_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: nomor,
          type: "template",
          template: {
            name: WA_TEMPLATE,
            language: { code: "id" },
            components: [
              { type: "body", parameters: [{ type: "text", text: kode }] },
              {
                type: "button",
                sub_type: "url",
                index: "0",
                parameters: [{ type: "text", text: kode }],
              },
            ],
          },
        }),
        signal: AbortSignal.timeout(12000),
      })
    : await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: { Authorization: WA_TOKEN },
        body: new URLSearchParams({
          target: nomor,
          countryCode: "62",
          message: `${kode} adalah kode Reka kamu, berlaku 10 menit.\n\nJangan berikan ke siapa pun, termasuk yang mengaku admin Reka. Kalau kamu tidak memintanya, abaikan pesan ini.`,
        }),
        signal: AbortSignal.timeout(12000),
      });
  const data = await res.json().catch(() => ({}));
  const terkirim = res.ok && (WA_NOMOR_ID ? true : data.status === true);
  if (!terkirim) console.error("WhatsApp menolak:", res.status, data);
  return terkirim;
};

const kirimKode = async (akun: string, nomor: string, tujuan: string) => {
  const kode = buatKode();
  await rpc("wa_simpan_kode", {
    p_user: akun,
    p_tujuan: tujuan,
    p_sidik: await sidik(tujuan, nomor, kode),
  });
  return await kirimWa(nomor, kode);
};

// Batas kirim dihitung untuk semua nomor, terdaftar atau tidak, supaya
// jawabannya tidak membocorkan nomor mana yang punya akun
const batasKirim = async (nomor: string) =>
  (await boleh(`jeda:${nomor}`, 1, 60)) &&
  (await boleh(`kirim:${nomor}`, 5, HARI)) &&
  (await boleh("kirim-semua", 300, HARI));

const siap = Boolean(WA_TOKEN) && (!WA_NOMOR_ID || Boolean(WA_TEMPLATE));

const sesi = (d: Record<string, unknown>) => ({
  access_token: d.access_token,
  refresh_token: d.refresh_token,
  expires_in: d.expires_in,
});

// Pemilik token yang sedang masuk, beserta nomornya
const pemilik = async (req: Request) => {
  const token = req.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
  if (token.split(".").length !== 3) return null;
  const res = await fetch(`${URL_DASAR}/auth/v1/user`, {
    headers: { apikey: UMUM, Authorization: `Bearer ${token}` },
  });
  const orang = res.ok ? await res.json() : null;
  if (!orang?.id) return null;
  const { data } = await ambil(
    `/rest/v1/profiles?select=whatsapp&id=eq.${orang.id}&account_status=eq.active`,
    undefined,
    LAYANAN,
    "GET",
  );
  return data?.[0]?.whatsapp
    ? { id: orang.id as string, nomor: data[0].whatsapp as string }
    : null;
};

const jalankan = async (req: Request) => {
  const isi = await req.json().catch(() => ({}));
  const nomor = String(isi.nomor ?? "");
  const kode = String(isi.kode ?? "");
  const nomorBenar = /^62\d{8,13}$/.test(nomor);
  const kodeBenar = /^\d{6}$/.test(kode);

  if (isi.tindakan === "cek") return { siap };

  if (isi.tindakan === "masuk") {
    const sandi = String(isi.sandi ?? "");
    if (!nomorBenar || !sandi || sandi.length > 200) return { kode: "salah" };
    if (!(await boleh(`masuk:${nomor}`, 8, 900))) return { kode: "sering" };
    const akun = await cariAkun(nomor);
    // Nomor yang tidak terdaftar tetap dicoba, supaya lama jawabannya sama
    const { ok, data } = await ambil(
      "/auth/v1/token?grant_type=password",
      { email: akun?.email ?? "tidak-ada@reka.invalid", password: sandi },
      UMUM,
    );
    return ok && akun ? { sesi: sesi(data) } : { kode: "salah" };
  }

  if (isi.tindakan === "kirim") {
    if (!siap) return { kode: "belum_siap" };
    if (!nomorBenar) return { kode: "isian" };
    if (!(await batasKirim(nomor))) return { kode: "sering" };
    const akun = await cariAkun(nomor);
    // Hanya nomor yang sudah dibuktikan milik pemilik akunnya. Akun admin
    // hanya bisa dipulihkan lewat email.
    if (akun?.sah && !akun.admin)
      EdgeRuntime.waitUntil(kirimKode(akun.id, nomor, "sandi"));
    return { ok: true };
  }

  if (isi.tindakan === "pulih") {
    if (!nomorBenar || !kodeBenar) return { kode: "salah" };
    if (!(await boleh(`pulih:${nomor}`, 10, 3600))) return { kode: "sering" };
    const akun = await cariAkun(nomor);
    if (!akun?.sah || akun.admin) return { kode: "salah" };
    const hasil = await rpc("wa_cek_kode", {
      p_user: akun.id,
      p_tujuan: "sandi",
      p_sidik: await sidik("sandi", nomor, kode),
    });
    if (hasil !== "ok") return { kode: "salah" };
    const link = await ambil(
      "/auth/v1/admin/generate_link",
      { type: "recovery", email: akun.email },
      LAYANAN,
    );
    const { ok, data } = await ambil(
      "/auth/v1/verify",
      { type: "recovery", token_hash: link.data?.hashed_token },
      UMUM,
    );
    return ok && data?.access_token ? { sesi: sesi(data) } : { kode: "gagal" };
  }

  if (isi.tindakan === "kirim_sah") {
    if (!siap) return { kode: "belum_siap" };
    const saya = await pemilik(req);
    if (!saya) return { kode: "ditolak" };
    if (!(await batasKirim(saya.nomor))) return { kode: "sering" };
    return (await kirimKode(saya.id, saya.nomor, "sah"))
      ? { ok: true }
      : { kode: "gagal" };
  }

  if (isi.tindakan === "sahkan") {
    const saya = await pemilik(req);
    if (!saya) return { kode: "ditolak" };
    if (!kodeBenar) return { kode: "salah" };
    const hasil = await rpc("wa_cek_kode", {
      p_user: saya.id,
      p_tujuan: "sah",
      p_sidik: await sidik("sah", saya.nomor, kode),
    });
    if (hasil !== "ok") return { kode: "salah" };
    return (await rpc("wa_sahkan", { p_user: saya.id, p_nomor: saya.nomor }))
      ? { ok: true }
      : { kode: "gagal" };
  }
  return { kode: "isian" };
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return jawab({ kode: "metode" });
  try {
    return jawab(await jalankan(req));
  } catch (galat) {
    console.error(galat);
    return jawab({ kode: "gagal" });
  }
});
