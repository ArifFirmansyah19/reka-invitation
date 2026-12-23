import Musik from "@/components/admin/Musik";
import { ambilLagu } from "@/lib/admin";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Musik, Admin Reka" };

export default async function Halaman() {
  const lagu = (await ambilLagu()).map((l) => ({
    ...l,
    alamat: l.berkas && alamatBerkas("musik", l.berkas),
  }));
  return <Musik lagu={lagu} />;
}
