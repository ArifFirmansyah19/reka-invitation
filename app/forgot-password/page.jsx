import { FormLupa } from "@/components/akun/Formulir";
import { waSiap } from "@/lib/akun";
import { ambilKontak } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { fontTema } from "@/lib/font";

export const metadata = { title: "Lupa kata sandi, Reka Invitation" };

export default async function HalamanLupa({ searchParams }) {
  const [{ pesan }, siap, { whatsapp }] = await Promise.all([
    searchParams,
    waSiap(),
    ambilKontak(),
  ]);
  return (
    <div className={fontTema}>
      <FormLupa
        pesan={pesan}
        waSiap={siap}
        bantuan={tautanWhatsApp(
          whatsapp,
          "Halo admin, saya lupa kata sandi Reka dan kodenya tidak datang.",
        )}
      />
    </div>
  );
}
