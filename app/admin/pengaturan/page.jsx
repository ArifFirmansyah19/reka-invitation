import LogoBank from "@/components/admin/LogoBank";
import Pengaturan from "@/components/admin/Pengaturan";
import { ambilLagu, ambilPengaturan } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";
import { alamatBerkas, penyediaAktif } from "@/lib/supabase";

export const metadata = { title: "Pengaturan, Admin Reka" };

export default async function Halaman() {
  await wajibPemilik();
  const [atur, lagu, google] = await Promise.all([
    ambilPengaturan(),
    ambilLagu(),
    penyediaAktif("google"),
  ]);
  return (
    <>
      <Pengaturan atur={atur} lagu={lagu} google={google} />
      <LogoBank
        logo={atur.logo_bank}
        atur={atur.bank_atur}
        alamat={alamatBerkas("undangan", "")}
      />
    </>
  );
}
