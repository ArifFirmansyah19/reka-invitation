import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FormNomor } from "@/components/akun/Formulir";
import { amanLanjut, berandaPeran } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilCalon } from "@/lib/google";
import { ambilProfil } from "@/lib/pengguna";

export const metadata = { title: "Nomor WhatsApp, Reka Invitation" };

export default async function HalamanLengkapi({ searchParams }) {
  const tujuan = amanLanjut((await searchParams).lanjut);
  // Baru memilih akun Google, belum tersimpan di Reka
  const calon = ambilCalon(await cookies());
  if (calon)
    return (
      <div className={fontTema}>
        <FormNomor lanjut={tujuan} nama={calon.nama} email={calon.email} baru />
      </div>
    );
  const { peran, nama, email, whatsapp } = await ambilProfil();
  if (whatsapp || peran !== "pengguna") redirect(tujuan || berandaPeran(peran));
  return (
    <div className={fontTema}>
      <FormNomor lanjut={tujuan} nama={nama} email={email} />
    </div>
  );
}
