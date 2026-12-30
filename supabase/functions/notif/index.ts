// Dipanggil database setiap ada pesanan, bukti bayar, atau undangan yang
// menunggu. Pemanggilnya dikenali dari rahasia yang hanya ada di database.
import { buatKunci, sandikan, tandaTangan } from "./kirim.ts";

const URL_DASAR = Deno.env.get("SUPABASE_URL")!;
const LAYANAN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITUS = "https://reka-invitation.vercel.app";

const rpc = async (nama: string, isi = {}) => {
  const res = await fetch(`${URL_DASAR}/rest/v1/rpc/${nama}`, {
    method: "POST",
    headers: {
      apikey: LAYANAN,
      Authorization: `Bearer ${LAYANAN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(isi),
  });
  if (!res.ok) throw new Error(`${nama} ${res.status}`);
  return res.status === 204 ? null : await res.json();
};

Deno.serve(async (req) => {
  const rahasia = req.headers.get("x-reka-rahasia") ?? "";
  if (
    req.method !== "POST" ||
    !rahasia ||
    !(await rpc("sistem_cocok", { p_rahasia: rahasia }))
  )
    return Response.json({ kode: "ditolak" }, { status: 403 });

  let kunci = await rpc("sistem_kunci_push");
  if (!kunci?.push_umum) {
    const baru = await buatKunci();
    kunci = await rpc("sistem_kunci_push", {
      p_umum: baru.umum,
      p_rahasia: baru.rahasia,
    });
  }
  const { id } = await req.json().catch(() => ({}));
  if (!Number.isInteger(id)) return Response.json({ siap: true });

  const n = await rpc("sistem_notif", { p_id: id });
  if (!n) return Response.json({ terkirim: 0 });
  const isi = JSON.stringify({
    id: n.id,
    judul: n.judul,
    isi: n.isi,
    tautan: n.tautan,
    jenis: n.jenis,
  });
  const mati: number[] = [];
  const hasil = await Promise.all(
    n.tujuan.map(
      async (t: {
        id: number;
        alamat: string;
        p256dh: string;
        auth: string;
      }) => {
        try {
          const res = await fetch(t.alamat, {
            method: "POST",
            headers: {
              Authorization: await tandaTangan(t.alamat, kunci, SITUS),
              "Content-Encoding": "aes128gcm",
              "Content-Type": "application/octet-stream",
              TTL: "86400",
              Urgency: "high",
            },
            body: await sandikan(isi, t.p256dh, t.auth),
            redirect: "manual",
            signal: AbortSignal.timeout(15000),
          });
          await res.body?.cancel();
          // HP itu sudah tidak menerima lagi
          if (res.status === 404 || res.status === 410) mati.push(t.id);
          return res.status;
        } catch {
          return 0;
        }
      },
    ),
  );
  if (mati.length) await rpc("sistem_langganan_mati", { p_id: mati });
  return Response.json({ status: hasil });
});
