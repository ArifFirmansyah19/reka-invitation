import { bacaJson } from "@/lib/bacaJson";
import { bukaChat, hapusBerkasChat, hapusChat, kirimChat } from "@/lib/chat";

const TOLAK = () => Response.json({ galat: "gagal" }, { status: 400 });

export async function GET(request) {
  const q = request.nextUrl.searchParams;
  const bulat = (nama) => {
    const n = Number(q.get(nama));
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  };
  const data = await bukaChat({
    untuk: q.get("untuk"),
    setelah: bulat("setelah") ?? 0,
    sebelum: bulat("sebelum"),
    tandai: q.get("tandai") === "1",
  });
  return data ? Response.json(data) : TOLAK();
}

export async function POST(request) {
  const { isi, untuk, berkas } = await bacaJson(request);
  if (typeof isi !== "string" || (untuk && typeof untuk !== "string"))
    return TOLAK();
  const data = await kirimChat({
    isi: isi.slice(0, 1000),
    untuk: untuk || null,
    berkas: berkas && typeof berkas === "object" ? berkas : null,
  });
  return data ? Response.json(data) : TOLAK();
}

export async function DELETE(request) {
  const { ids, semua, untuk, berkas } = await bacaJson(request);
  const benar =
    ids === null ||
    (Array.isArray(ids) &&
      ids.length > 0 &&
      ids.length <= 100 &&
      ids.every(Number.isSafeInteger));
  if (!benar || (untuk && typeof untuk !== "string")) return TOLAK();
  const data =
    berkas === true
      ? await hapusBerkasChat({ ids, untuk })
      : await hapusChat({
          ids,
          semua: semua === true,
          untuk: untuk || null,
        });
  return data ? Response.json(data) : TOLAK();
}
