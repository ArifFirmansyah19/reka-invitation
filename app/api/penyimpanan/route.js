import { ambilPenggunaan } from "@/lib/admin";
import { ambilPengguna } from "@/lib/akun";

// Angka terbaru untuk halaman Penyimpanan yang sedang dibuka
export async function GET() {
  const pengguna = await ambilPengguna();
  if (pengguna?.peran !== "pemilik")
    return Response.json({ galat: "ditolak" }, { status: 403 });
  return Response.json(await ambilPenggunaan(), {
    headers: { "Cache-Control": "no-store" },
  });
}
