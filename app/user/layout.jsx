import KerangkaUser from "@/components/akun/KerangkaUser";
import { wajibMasuk } from "@/lib/akun";

export default async function LayoutUser({ children }) {
  await wajibMasuk("/user");
  return <KerangkaUser>{children}</KerangkaUser>;
}
