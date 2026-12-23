import { redirect } from "next/navigation";
import { ambilPengguna, berandaPeran } from "@/lib/akun";

// Halaman pertama saat aplikasi dibuka dari layar HP: admin ke halaman admin,
// pengguna ke undangannya, yang belum masuk ke halaman masuk.
export async function GET() {
  const pengguna = await ambilPengguna();
  redirect(pengguna ? berandaPeran(pengguna.peran) : "/login");
}
