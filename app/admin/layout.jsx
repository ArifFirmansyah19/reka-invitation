import KerangkaAdmin from "@/components/akun/KerangkaAdmin";
import { wajibAdmin } from "@/lib/akun";

export default async function LayoutAdmin({ children }) {
  await wajibAdmin();
  return <KerangkaAdmin>{children}</KerangkaAdmin>;
}
