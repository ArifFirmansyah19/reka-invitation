// Menghapus foto dan dokumen chat yang sudah lewat 3 hari. Dipanggil database
// tiap jam dengan kunci rahasia, jadi tidak bisa dijalankan orang lain.
const URL_DASAR = Deno.env.get("SUPABASE_URL")!;
const LAYANAN = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const minta = async (jalur: string, metode: string, isi: unknown) => {
  const res = await fetch(`${URL_DASAR}${jalur}`, {
    method: metode,
    headers: {
      apikey: LAYANAN,
      Authorization: `Bearer ${LAYANAN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(isi),
  });
  if (!res.ok) throw new Error(`${jalur} ${res.status} ${await res.text()}`);
  return res.json();
};

Deno.serve(async (req) => {
  const rahasia = req.headers.get("x-reka-rahasia") ?? "";
  try {
    if (
      req.method !== "POST" ||
      !rahasia ||
      !(await minta("/rest/v1/rpc/sistem_cocok", "POST", {
        p_rahasia: rahasia,
      }))
    )
      return Response.json({ galat: "ditolak" }, { status: 403 });
    let jumlah = 0;
    // Paling banyak 100 berkas sekali minta, diulang sampai habis
    for (let i = 0; i < 20; i++) {
      const berkas: string[] = await minta(
        "/rest/v1/rpc/sistem_berkas_chat_lewat",
        "POST",
        {},
      );
      if (!berkas.length) break;
      const hilang: unknown[] = await minta(
        "/storage/v1/object/chat",
        "DELETE",
        { prefixes: berkas },
      );
      jumlah += hilang.length;
      if (!hilang.length) break;
    }
    return Response.json({ jumlah });
  } catch (e) {
    console.error("Bersih chat gagal:", e);
    return Response.json({ galat: "gagal" }, { status: 500 });
  }
});
