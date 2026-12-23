import Paket from "@/components/admin/Paket";
import { ambilPaket } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";

export const metadata = { title: "Paket, Admin Reka" };

export default async function Halaman() {
  await wajibPemilik();
  return <Paket paket={await ambilPaket()} />;
}
