import Profil from "@/components/admin/Profil";
import { ambilProfil } from "@/lib/admin";

export const metadata = { title: "Profil saya, Admin Reka" };

export default async function Halaman() {
  const { nama, email, peran, foto, berkas } = await ambilProfil();
  return <Profil pengguna={{ nama, email, peran, foto }} berkas={berkas} />;
}
