import Lainnya from "@/components/admin/Lainnya";
import { ambilProfil } from "@/lib/admin";

export const metadata = { title: "Lainnya, Admin Reka" };

export default async function Halaman() {
  const { nama, email, peran, foto } = await ambilProfil();
  return <Lainnya pengguna={{ nama, email, peran, foto }} />;
}
