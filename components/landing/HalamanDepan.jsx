import { PenyediaKatalog } from "@/components/Katalog";
import { PenyediaBahasa } from "@/lib/bahasa";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";
import { SITUS_TAMU } from "@/lib/supabase";
import Landing from "./Landing";

// Dipakai / (Indonesia) dan /en (Inggris)
export default async function HalamanDepan({ en = false }) {
  const [katalog, kontak] = await Promise.all([ambilKatalog(), ambilKontak()]);
  return (
    <div lang={en ? "en" : "id"} className={fontTema}>
      <PenyediaBahasa en={en}>
        <PenyediaKatalog nilai={katalog}>
          <Landing situs={SITUS_TAMU} kontak={kontak} />
        </PenyediaKatalog>
      </PenyediaBahasa>
    </div>
  );
}
