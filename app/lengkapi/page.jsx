import { redirect } from "next/navigation";
import { FormNomor } from "@/components/akun/Formulir";
import { amanLanjut, berandaPeran } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilProfil } from "@/lib/pengguna";

export const metadata = { title: "Nomor WhatsApp, Reka Invitation" };

export default async function HalamanLengkapi({ searchParams }) {
  const tujuan = amanLanjut((await searchParams).lanjut);
  const { peran, nama, whatsapp } = await ambilProfil();
  if (whatsapp || peran !== "pengguna") redirect(tujuan || berandaPeran(peran));
  return (
    <div className={fontTema}>
      <FormNomor lanjut={tujuan} nama={nama} />
    </div>
  );
}
