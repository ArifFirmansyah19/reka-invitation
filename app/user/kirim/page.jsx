import { redirect } from "next/navigation";
import PilihUndangan from "@/components/pengguna/PilihUndangan";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Kirim WhatsApp, Reka" };

export default async function Halaman() {
  const undangan = await ambilUndanganSaya();
  if (undangan.length === 1) redirect(`/user/undangan/${undangan[0].id}/kirim`);
  return <PilihUndangan undangan={undangan} />;
}
