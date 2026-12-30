import Penyimpanan from "@/components/admin/Penyimpanan";
import { ambilPenggunaan } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";

export const metadata = { title: "Penyimpanan, Admin Reka" };

export default async function Halaman() {
  await wajibPemilik();
  return <Penyimpanan awal={await ambilPenggunaan()} />;
}
