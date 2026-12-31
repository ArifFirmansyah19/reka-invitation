import { cookies } from "next/headers";
import { COOKIE_AKTIF, COOKIE_SEGAR, tandaiAktif } from "@/lib/supabase";

const masihMasuk = (cookie) =>
  cookie.has(COOKIE_AKTIF) && cookie.has(COOKIE_SEGAR);

export async function GET() {
  return Response.json({ aktif: masihMasuk(await cookies()) });
}

// Pengguna masih menyentuh layar atau mengetik. Sesi yang sudah habis tidak
// bisa dihidupkan lagi dari sini.
export async function POST() {
  const cookie = await cookies();
  const aktif = masihMasuk(cookie);
  if (aktif) tandaiAktif(cookie);
  return Response.json({ aktif }, { status: aktif ? 200 : 401 });
}
