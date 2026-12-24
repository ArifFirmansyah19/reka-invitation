import Profil from "@/components/admin/Profil";
import { ambilProfil } from "@/lib/admin";
import { waSiap } from "@/lib/akun";

export const metadata = { title: "Profil saya, Admin Reka" };

export default async function Halaman() {
  const [profil, kodeWa] = await Promise.all([ambilProfil(), waSiap()]);
  return <Profil pengguna={profil} berkas={profil.berkas} waSiap={kodeWa} />;
}
