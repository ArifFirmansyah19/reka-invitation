import { bukaChat, kirimChat } from "@/lib/chat";

const TOLAK = () => Response.json({ galat: "gagal" }, { status: 400 });

export async function GET(request) {
  const q = request.nextUrl.searchParams;
  const setelah = Number(q.get("setelah"));
  const data = await bukaChat({
    untuk: q.get("untuk"),
    setelah: Number.isSafeInteger(setelah) && setelah > 0 ? setelah : 0,
    tandai: q.get("tandai") === "1",
  });
  return data ? Response.json(data) : TOLAK();
}

export async function POST(request) {
  // Formulir dari situs lain tidak bisa mengirim JSON
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return TOLAK();
  const { isi, untuk } = await request.json().catch(() => ({}));
  if (typeof isi !== "string" || (untuk && typeof untuk !== "string"))
    return TOLAK();
  const data = await kirimChat({
    isi: isi.slice(0, 1000),
    untuk: untuk || null,
  });
  return data ? Response.json(data) : TOLAK();
}
