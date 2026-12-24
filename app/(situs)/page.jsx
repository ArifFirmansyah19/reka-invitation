import { PenyediaKatalog } from "@/components/Katalog";
import Landing from "@/components/landing/Landing";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";
import { SITUS_TAMU } from "@/lib/supabase";

export default async function HomePage() {
  return (
    <div className={fontTema}>
      <PenyediaKatalog nilai={await ambilKatalog()}>
        <Landing situs={SITUS_TAMU} kontak={await ambilKontak()} />
      </PenyediaKatalog>
    </div>
  );
}
