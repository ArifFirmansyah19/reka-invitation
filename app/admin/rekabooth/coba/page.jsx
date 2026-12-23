import CobaBooth from "@/components/admin/CobaBooth";
import {
  ambilBingkai,
  ambilDaftarUndangan,
  ambilPengaturan,
} from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { gabungBingkai } from "@/lib/katalog";

export const metadata = { title: "Coba RekaBooth, Admin Reka" };

export default async function Halaman({ searchParams }) {
  const { peran } = await wajibAdmin();
  const { template } = await searchParams;
  const [bingkai, undangan, atur] = await Promise.all([
    ambilBingkai(),
    ambilDaftarUndangan(),
    ambilPengaturan(),
  ]);
  return (
    <div className={fontTema}>
      <CobaBooth
        bingkai={bingkai
          .filter((b) => !b.dihapus_pada)
          .map(gabungBingkai)
          .filter(Boolean)}
        awal={template}
        acara={undangan.map((u) => ({
          id: u.id,
          folder: `Pernikahan ${u.pasangan}`,
          judul: u.pasangan,
          tanggal: u.tanggal_acara,
        }))}
        clientId={atur.google_client_id}
        pemilik={peran === "pemilik"}
      />
    </div>
  );
}
