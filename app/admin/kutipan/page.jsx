import KelolaKutipan from "@/components/admin/KelolaKutipan";
import { ambilSemuaKutipan } from "@/lib/admin";
import { fontTema } from "@/lib/font";

export const metadata = { title: "Kutipan, Admin Reka" };

export default async function Halaman() {
  return (
    <div className={fontTema}>
      <KelolaKutipan kutipan={await ambilSemuaKutipan()} />
    </div>
  );
}
