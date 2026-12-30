import { tautanBerkasChat } from "@/lib/chat";

const JALUR = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.[a-z]{2,4}$/;

// Mengantar ke alamat sementara fotonya. Hanya pemilik obrolan dan admin yang
// mendapat alamatnya, diperiksa oleh aturan penyimpanan.
export async function GET(request) {
  const q = request.nextUrl.searchParams;
  const jalur = q.get("jalur") ?? "";
  const alamat = JALUR.test(jalur) && (await tautanBerkasChat(jalur));
  if (!alamat) return new Response("Berkas tidak ditemukan", { status: 404 });
  const url = new URL(alamat);
  const unduh = q.get("unduh");
  if (unduh) url.searchParams.set("download", unduh.slice(0, 120));
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.href,
      "Cache-Control": "private, max-age=1800",
    },
  });
}
