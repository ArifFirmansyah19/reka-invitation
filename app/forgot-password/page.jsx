import { FormLupa } from "@/components/akun/Formulir";
import { ambilKontak } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { fontTema } from "@/lib/font";

export const metadata = { title: "Lupa kata sandi, Reka Invitation" };

export default async function HalamanLupa({ searchParams }) {
  const [{ pesan }, { whatsapp }] = await Promise.all([
    searchParams,
    ambilKontak(),
  ]);
  return (
    <div className={fontTema}>
      <FormLupa
        pesan={pesan}
        bantuan={tautanWhatsApp(
          whatsapp,
          "Halo admin, saya lupa kata sandi Reka dan emailnya tidak datang.",
        )}
      />
    </div>
  );
}
