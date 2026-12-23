import Keuangan from "@/components/admin/Keuangan";
import { ambilPesanan } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";

export const metadata = { title: "Keuangan, Admin Reka" };

export default async function Halaman() {
  await wajibPemilik();
  return <Keuangan pesanan={await ambilPesanan()} />;
}
