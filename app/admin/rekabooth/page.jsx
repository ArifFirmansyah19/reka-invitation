import RekaBooth from "@/components/admin/RekaBooth";
import { ambilBingkai } from "@/lib/admin";
import { fontTema } from "@/lib/font";
import { gabungBingkai } from "@/lib/katalog";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "RekaBooth, Admin Reka" };

export default async function Halaman() {
  const bingkai = await ambilBingkai();
  return (
    <div className={fontTema}>
      <RekaBooth
        bingkai={bingkai
          .map((b) => ({ ...b, tampil: gabungBingkai(b) }))
          .filter((b) => b.tampil)}
        alamatFoto={alamatBerkas("undangan", "")}
      />
    </div>
  );
}
