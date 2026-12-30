import Profil from "@/components/admin/Profil";
import { ambilProfil } from "@/lib/admin";

export const metadata = { title: "Profil saya, Admin Reka" };

export default async function Halaman() {
  const profil = await ambilProfil();
  return <Profil pengguna={profil} berkas={profil.berkas} />;
}
