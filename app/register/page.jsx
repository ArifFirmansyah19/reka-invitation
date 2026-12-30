import { redirect } from "next/navigation";
import { FormDaftar } from "@/components/akun/Formulir";
import { amanLanjut, ambilPengguna, berandaPeran } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { penyediaAktif } from "@/lib/supabase";

export const metadata = { title: "Daftar, Reka Invitation" };

export default async function HalamanDaftar({ searchParams }) {
  const { lanjut } = await searchParams;
  const tujuan = amanLanjut(lanjut);
  const pengguna = await ambilPengguna();
  if (pengguna) redirect(tujuan || berandaPeran(pengguna.peran));
  const google = await penyediaAktif("google");
  return (
    <div className={fontTema}>
      <FormDaftar lanjut={tujuan} google={google} />
    </div>
  );
}
