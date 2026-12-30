import Cadangan from "@/components/admin/Cadangan";
import { ambilCadangan } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";

export const metadata = { title: "Cadangan, Admin Reka" };

export default async function Halaman() {
  await wajibPemilik();
  return <Cadangan {...await ambilCadangan()} />;
}
