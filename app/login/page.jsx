import { redirect } from "next/navigation";
import { FormMasuk } from "@/components/akun/Formulir";
import { amanLanjut, ambilPengguna, berandaPeran } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { penyediaAktif } from "@/lib/supabase";

export const metadata = { title: "Masuk, Reka Invitation" };

export default async function HalamanMasuk({ searchParams }) {
  const { lanjut, pesan } = await searchParams;
  const tujuan = amanLanjut(lanjut);
  const pengguna = await ambilPengguna();
  if (pengguna) redirect(tujuan || berandaPeran(pengguna.peran));
  const google = await penyediaAktif("google");
  return (
    <div className={fontTema}>
      <FormMasuk lanjut={tujuan} pesan={pesan} google={google} />
    </div>
  );
}
