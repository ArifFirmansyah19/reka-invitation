import Tim from "@/components/admin/Tim";
import { wajibPemilik } from "@/lib/akun";

export const metadata = { title: "Tim admin, Admin Reka" };

export default async function Halaman() {
  return <Tim pengguna={await wajibPemilik()} />;
}
