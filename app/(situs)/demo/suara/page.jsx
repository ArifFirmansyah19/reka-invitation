import CobaSuara from "@/components/suara/CobaSuara";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";

export const metadata = {
  title: "Coba RekaVoice, Reka Invitation",
  robots: { index: false },
};

// Dibuka dari formulir. Rekamannya bisa didengar, tapi tidak dikirim.
export default async function Halaman() {
  const { tema } = await ambilKatalog();
  return (
    <div className={fontTema}>
      <CobaSuara tema={tema.find((t) => t.siap)} data={CONTOH} />
    </div>
  );
}
