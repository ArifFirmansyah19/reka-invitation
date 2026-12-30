import { bacaJson } from "@/lib/bacaJson";
import { izinBerkasChat } from "@/lib/chat";

export async function POST(request) {
  const { untuk, tipe, ukuran } = await bacaJson(request);
  const izin =
    typeof tipe === "string" &&
    (await izinBerkasChat({
      untuk: typeof untuk === "string" && untuk ? untuk : null,
      tipe,
      ukuran: Number(ukuran),
    }));
  return Response.json(izin || { galat: "gagal" }, {
    status: izin ? 200 : 400,
  });
}
