import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ambilPengguna, berandaPeran } from "@/lib/akun";
import { COOKIE_SEGAR } from "@/lib/supabase";

// Halaman pertama saat aplikasi dibuka dari layar HP: admin ke halaman admin,
// pengguna ke undangannya, yang belum masuk ke halaman depan.
export async function GET() {
  const pengguna = await ambilPengguna();
  if (pengguna) redirect(berandaPeran(pengguna.peran));
  // Sesinya ada tapi tidak terbaca: masuk lagi, supaya tidak berputar dengan
  // halaman depan
  redirect((await cookies()).has(COOKIE_SEGAR) ? "/login" : "/");
}
