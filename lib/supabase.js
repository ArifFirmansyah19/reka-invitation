import "server-only";

// Penghubung ke layanan akun Supabase. Hanya berjalan di server, jadi token
// pengguna tidak pernah terbaca oleh kode di browser.
// Alamat dan kunci publishable ini bukan rahasia, jadi boleh ada di kode.
const ALAMAT =
  process.env.SUPABASE_URL ?? "https://ghhvagmmpstnbyllqqvy.supabase.co";
const KUNCI =
  process.env.SUPABASE_PUBLISHABLE_KEY ??
  "sb_publishable_TAfSl4wGPmUOzwdw7dSqQQ_OUuWJC7C";

// Di Vercel alamatnya terbaca otomatis. Isi SITUS_URL kalau sudah punya domain.
const VERCEL = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITUS =
  process.env.SITUS_URL ??
  (VERCEL ? `https://${VERCEL}` : "http://localhost:3000");
// Link untuk tamu harus bisa dibuka dari HP mereka, jadi jangan sampai berisi
// alamat localhost saat dibuka dari komputer sendiri
export const SITUS_TAMU = SITUS.includes("//localhost")
  ? "https://reka-invitation.vercel.app"
  : SITUS;
export const COOKIE_AKSES = "reka-akses";
export const COOKIE_SEGAR = "reka-segar";
// Tanda masih ada kegiatan. Cookie ini hilang sendiri setelah 1 jam tanpa
// kegiatan, dan tanpa cookie ini pengguna harus masuk lagi.
export const COOKIE_AKTIF = "reka-aktif";
export const COOKIE_PKCE = "reka-pkce";
// Hanya penanda akun mana yang sedang masuk, supaya draf di perangkat ini tidak
// tertukar antar akun. Bukan kunci, jadi boleh dibaca di browser.
export const COOKIE_AKUN = "reka-akun";
// Tanda baru saja membuktikan diri lewat link atau kode, jadi boleh membuat
// kata sandi baru tanpa menulis yang lama
export const COOKIE_PULIH = "reka-pulih";

// Tanda pengenal Google milik calon pengguna yang nomornya belum diisi.
// Akunnya belum ada di database sampai nomornya disimpan.
export const COOKIE_CALON = "reka-calon";

const DASAR = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const PESAN = {
  invalid_credentials: "Email atau kata sandi salah.",
  otp_expired: "Kodenya salah atau sudah kedaluwarsa. Periksa lagi.",
  email_not_confirmed:
    "Email belum dikonfirmasi. Buka link yang kami kirim ke emailmu.",
  user_already_exists: "Email ini sudah terdaftar. Coba masuk.",
  email_exists: "Email ini sudah terdaftar. Coba masuk.",
  weak_password: "Kata sandi terlalu mudah ditebak. Coba yang lebih panjang.",
  same_password: "Kata sandi baru harus berbeda dari yang lama.",
  email_address_invalid: "Alamat email tidak bisa dipakai. Periksa lagi.",
  email_address_not_authorized:
    "Email konfirmasi belum bisa dikirim ke alamat ini.",
  signup_disabled: "Pendaftaran sedang ditutup.",
  over_email_send_rate_limit:
    "Terlalu banyak email dikirim. Coba lagi satu jam lagi.",
  over_request_rate_limit: "Terlalu banyak percobaan. Tunggu sebentar.",
};

export async function panggil(jalur, { metode = "POST", isi, token } = {}) {
  try {
    const res = await fetch(`${ALAMAT}/auth/v1${jalur}`, {
      method: metode,
      headers: {
        apikey: KUNCI,
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: isi && JSON.stringify(isi),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { data };
    const kode = data.error_code ?? data.code;
    return {
      kode,
      galat:
        PESAN[kode] ??
        (res.status === 429
          ? PESAN.over_request_rate_limit
          : "Permintaan belum berhasil. Coba lagi."),
    };
  } catch {
    return {
      kode: "jaringan",
      galat: "Server akun tidak menjawab. Cek internet, lalu coba lagi.",
    };
  }
}

// Peran dan status akun dari database (fungsi get_my_access). Pengguna tidak bisa
// mengubahnya sendiri. Hasil null berarti tidak bisa dipastikan, jadi ditolak.
export async function ambilAkses(token) {
  try {
    const res = await fetch(`${ALAMAT}/rest/v1/rpc/get_my_access`, {
      method: "POST",
      headers: {
        apikey: KUNCI,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const [akses] = await res.json();
    if (!akses) return null;
    return {
      nama: akses.display_name ?? "",
      aktif: akses.account_status === "active",
      peran:
        akses.role !== "ADMIN"
          ? "pengguna"
          : akses.is_primary_admin
            ? "pemilik"
            : "pengelola",
    };
  } catch {
    return null;
  }
}

// Membaca dan mengubah tabel. Tanpa token berarti sebagai pengunjung biasa.
// Yang boleh dilihat dan diubah ditentukan aturan RLS di database.
export async function db(jalur, { metode = "GET", isi, token, next } = {}) {
  try {
    const res = await fetch(`${ALAMAT}/rest/v1/${jalur}`, {
      method: metode,
      headers: {
        apikey: KUNCI,
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(isi !== undefined && { "Content-Type": "application/json" }),
        Prefer: "return=representation",
      },
      body: isi === undefined ? undefined : JSON.stringify(isi),
      ...(next ? { next } : { cache: "no-store" }),
      signal: AbortSignal.timeout(12000),
    });
    const data = await res.json().catch(() => null);
    if (res.ok) return { data };
    console.error("Database menolak:", metode, jalur.split("?")[0], data);
    return { kode: data?.code ?? String(res.status), pesan: data?.message };
  } catch {
    return { kode: "jaringan" };
  }
}

// PDF invoice dibuat oleh fungsi yang sama dengan pengirim emailnya, jadi
// isinya selalu sama dengan yang dilampirkan di email
export async function unduhInvoice(id, token) {
  try {
    const res = await fetch(`${ALAMAT}/functions/v1/email?id=${id}`, {
      headers: { apikey: KUNCI, Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

// Sambungan langsung untuk tanda chat baru, dibuka dari browser
export const SINYAL = {
  alamat: `${ALAMAT.replace(/^http/, "ws")}/realtime/v1/websocket`,
  kunci: KUNCI,
};

// Alamat untuk tamu mengirim foto RekaBooth, langsung dari browser
export const ALAMAT_DRIVE = `${ALAMAT}/functions/v1/drive`;

// Menjalankan fungsi di Supabase, untuk pekerjaan yang perlu kunci layanan
export async function fungsi(nama, isi, token, batas = 20000) {
  try {
    const res = await fetch(`${ALAMAT}/functions/v1/${nama}`, {
      method: "POST",
      headers: {
        apikey: KUNCI,
        ...(token && { Authorization: `Bearer ${token}` }),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(isi),
      cache: "no-store",
      signal: AbortSignal.timeout(batas),
    });
    return await res.json();
  } catch {
    return { kode: "jaringan" };
  }
}

// Berkas lagu yang diawali "/" ada di folder public, sisanya di Supabase
export const alamatBerkas = (wadah, berkas) =>
  berkas.startsWith("/")
    ? berkas
    : `${ALAMAT}/storage/v1/object/public/${wadah}/${berkas}`;

// Izin mengunggah satu file langsung dari browser ke Supabase
export async function izinUnggah(wadah, berkas, token) {
  const { data } = await simpanan(
    `object/upload/sign/${wadah}/${berkas}`,
    "POST",
    token,
    {},
  );
  return data?.url ? `${ALAMAT}/storage/v1${data.url}` : null;
}

// Alamat sementara untuk berkas di wadah tertutup, berlaku satu jam.
// Hasilnya { namaBerkas: alamat }.
export async function tautanRahasia(wadah, berkas, token) {
  if (!berkas.length) return {};
  const { data } = await simpanan(`object/sign/${wadah}`, "POST", token, {
    expiresIn: 3600,
    paths: berkas,
  });
  return Object.fromEntries(
    (data ?? [])
      .filter((f) => f.signedURL)
      .map((f) => [f.path, `${ALAMAT}/storage/v1${f.signedURL}`]),
  );
}

export const hapusBerkas = (wadah, daftar, token) =>
  simpanan(`object/${wadah}`, "DELETE", token, { prefixes: daftar });

async function simpanan(jalur, metode, token, isi) {
  try {
    const res = await fetch(`${ALAMAT}/storage/v1/${jalur}`, {
      method: metode,
      headers: {
        apikey: KUNCI,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(isi),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    return res.ok ? { data: await res.json() } : {};
  } catch {
    return {};
  }
}

export function tandaiAkun(cookie, token) {
  try {
    const isi = Buffer.from(token.split(".")[1], "base64url").toString();
    cookie.set(COOKIE_AKUN, JSON.parse(isi).sub, {
      ...DASAR,
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 30,
    });
  } catch {
    // Tokennya tidak terbaca, drafnya dianggap milik tamu
  }
}

// Dilebihkan sedikit, karena browser melapor tiap 2 menit (JagaSesi)
export const tandaiAktif = (cookie) =>
  cookie.set(COOKIE_AKTIF, "ya", { ...DASAR, maxAge: 60 * 62 });

// Memperpanjang token bukan kegiatan pengguna, jadi tanda aktifnya terpisah
export function mulaiSesi(cookie, sesi) {
  cookie.delete(COOKIE_CALON);
  simpanSesi(cookie, sesi);
  tandaiAktif(cookie);
}

export function simpanSesi(cookie, sesi) {
  tandaiAkun(cookie, sesi.access_token);
  cookie.set(COOKIE_AKSES, sesi.access_token, {
    ...DASAR,
    maxAge: Math.max(60, sesi.expires_in - 60),
  });
  cookie.set(COOKIE_SEGAR, sesi.refresh_token, {
    ...DASAR,
    maxAge: 60 * 60 * 24 * 30,
  });
}

// Kode reset hanya berlaku 1 menit. Cookie ini hilang sendiri saat waktunya
// habis, dan database menghanguskan kodenya sekali lagi.
export const KODE_BERLAKU = 60;
export const COOKIE_KODE = "reka-kode";
export const tandaiKode = (cookie, email) =>
  cookie.set(COOKIE_KODE, email, { ...DASAR, maxAge: KODE_BERLAKU + 2 });

export const simpanCalon = (cookie, calon) =>
  cookie.set(COOKIE_CALON, JSON.stringify(calon), {
    ...DASAR,
    maxAge: 60 * 30,
  });

export const tandaiPulih = (cookie) =>
  cookie.set(COOKIE_PULIH, "ya", { ...DASAR, maxAge: 60 * 15 });

export function hapusSesi(cookie) {
  cookie.delete(COOKIE_AKSES);
  cookie.delete(COOKIE_SEGAR);
  cookie.delete(COOKIE_AKUN);
  cookie.delete(COOKIE_AKTIF);
}

// Kode sekali pakai yang mengikat link email dan login Google ke browser
// yang memulainya, supaya link yang dicuri tidak bisa dipakai orang lain.
export async function buatPkce(cookie, lanjut, jenis = "masuk") {
  const b64 = (data) => Buffer.from(data).toString("base64url");
  const rahasia = b64(crypto.getRandomValues(new Uint8Array(32)));
  const sidik = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(rahasia),
  );
  cookie.set(COOKIE_PKCE, JSON.stringify({ rahasia, lanjut, jenis }), {
    ...DASAR,
    maxAge: 60 * 60,
  });
  return { code_challenge: b64(sidik), code_challenge_method: "s256" };
}

export const alamatMasuk = (parameter) =>
  `${ALAMAT}/auth/v1/authorize?${new URLSearchParams(parameter)}`;

export async function penyediaAktif(penyedia) {
  const { data } = await panggil("/settings", { metode: "GET" });
  return Boolean(data?.external?.[penyedia]);
}
