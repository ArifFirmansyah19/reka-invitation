import Tim from "@/components/admin/Tim";
import { ambilTim } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";

export const metadata = { title: "Tim admin, Admin Reka" };

export default async function Halaman() {
  await wajibPemilik();
  return <Tim tim={await ambilTim()} />;
}
