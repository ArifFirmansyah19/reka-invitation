// Membuat dan mengubah akun admin. Berjalan di Supabase karena perlu kunci
// layanan, jadi kunci itu tidak pernah ada di website. Hanya pemilik utama yang
// bisa memakainya: perannya ditanyakan ke database memakai token si pemanggil.
const URL_DASAR = Deno.env.get("SUPABASE_URL")!;
const LAYANAN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const UMUM = Deno.env.get("SUPABASE_ANON_KEY")!;

const jawab = (isi: unknown, status = 200) => Response.json(isi, { status });

const rpc = async (token: string, nama: string, isi = {}) => {
  const res = await fetch(`${URL_DASAR}/rest/v1/rpc/${nama}`, {
    method: "POST",
    headers: {
      apikey: UMUM,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(isi),
  });
  const data = await res.json().catch(() => null);
  return res.ok ? data : null;
};

const akun = async (metode: string, jalur: string, isi?: unknown) => {
  const res = await fetch(`${URL_DASAR}/auth/v1/admin/users${jalur}`, {
    method: metode,
    headers: {
      apikey: LAYANAN,
      Authorization: `Bearer ${LAYANAN}`,
      "Content-Type": "application/json",
    },
    body: isi ? JSON.stringify(isi) : undefined,
  });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return jawab({ kode: "metode" }, 405);
  const token = req.headers.get("Authorization")?.replace(/^Bearer /, "");
  if (!token) return jawab({ kode: "ditolak" }, 401);
  const akses = (await rpc(token, "get_my_access"))?.[0];
  if (
    akses?.role !== "ADMIN" ||
    akses.is_primary_admin !== true ||
    akses.account_status !== "active"
  )
    return jawab({ kode: "ditolak" }, 403);

  const isi = await req.json().catch(() => ({}));
  const sandi = typeof isi.sandi === "string" ? isi.sandi : "";
  if (sandi && (sandi.length < 8 || sandi.length > 72))
    return jawab({ kode: "sandi_pendek" }, 400);

  if (isi.tindakan === "buat") {
    if (!sandi || typeof isi.email !== "string")
      return jawab({ kode: "isian" }, 400);
    // Email dianggap sah karena pemilik sendiri yang mendaftarkannya
    const { ok, data } = await akun("POST", "", {
      email: isi.email,
      password: sandi,
      email_confirm: true,
      user_metadata: { full_name: String(isi.nama ?? "").slice(0, 60) },
    });
    if (!ok) return jawab({ kode: data.error_code ?? "gagal" }, 400);
    const hasil = await rpc(token, "atur_tim", {
      p_user: data.id,
      p_tindakan: "angkat",
    });
    if (hasil !== "ok") {
      await akun("DELETE", `/${data.id}`);
      return jawab({ kode: "gagal" }, 500);
    }
    return jawab({ ok: true });
  }

  if (isi.tindakan === "sandi") {
    const tim = await rpc(token, "daftar_tim");
    const orang = tim?.find(
      (t: { id: string; utama: boolean }) => t.id === isi.id && !t.utama,
    );
    if (!orang || !sandi) return jawab({ kode: "tidak_ada" }, 404);
    const { ok, data } = await akun("PUT", `/${orang.id}`, { password: sandi });
    return ok
      ? jawab({ ok: true })
      : jawab({ kode: data.error_code ?? "gagal" }, 400);
  }
  return jawab({ kode: "isian" }, 400);
});
