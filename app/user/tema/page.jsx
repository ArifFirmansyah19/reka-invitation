import Link from "next/link";
import { Kepala } from "@/components/admin/Bagian";
import KartuTema from "@/components/landing/KartuTema";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";

export const metadata = { title: "Lihat tema, Reka" };

const PASANGAN = {
  wanita: CONTOH.wanita.panggilan,
  pria: CONTOH.pria.panggilan,
  tanggal: CONTOH.tanggal,
};

export default async function Halaman({ searchParams }) {
  const { kelas } = await searchParams;
  const { tema, paket } = await ambilKatalog();
  const siap = tema.filter((t) => t.siap);
  const dipilih = paket.find((p) => p.id === kelas)?.id ?? "";
  return (
    <div className={fontTema}>
      <Kepala judul="Lihat tema">
        Lihat contohnya dulu, lalu tekan Pakai tema untuk mulai mengisi.
      </Kepala>
      <nav
        aria-label="Paket tema"
        className="-mx-4 mb-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-0"
      >
        {[{ id: "", nama: "Semua" }, ...paket].map((p) => (
          <Link
            key={p.id}
            href={p.id ? `/user/tema?kelas=${p.id}` : "/user/tema"}
            aria-current={dipilih === p.id ? "page" : undefined}
            className={`shrink-0 ${pilihan(dipilih === p.id)} ${FOKUS}`}
          >
            {p.nama}
          </Link>
        ))}
      </nav>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 xl:grid-cols-4 lg:gap-x-6">
        {siap
          .filter((t) => !dipilih || t.tarif.kelas.id === dipilih)
          .map((t) => (
            <KartuTema key={t.id} tema={t} pasangan={PASANGAN} dalamAkun />
          ))}
      </ul>
    </div>
  );
}
