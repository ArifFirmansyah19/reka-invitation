import Kerangka from "@/components/admin/Kerangka";
import { ambilProfil } from "@/lib/admin";

export default async function LayoutAdmin({ children }) {
  const { nama, email, peran, foto } = await ambilProfil();
  return (
    <Kerangka pengguna={{ nama, email, peran, foto }}>{children}</Kerangka>
  );
}
