import {
  ArrowLeftRight,
  ChevronRight,
  Download,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { FOKUS } from "@/components/landing/gaya";
import FotoProfil from "./FotoProfil";
import TombolKeluar from "./TombolKeluar";
import { menuLainnya } from "./menu";

const KARTU = "overflow-hidden rounded-2xl bg-white";
const BARIS = `flex min-h-15 w-full items-center gap-4 px-4 text-left font-semibold active:bg-kabut ${FOKUS}`;

const Baris = ({ href, nama, Ikon, kelas = "" }) => (
  <Link href={href} className={`${BARIS} ${kelas}`}>
    <span className="grid size-10 place-items-center rounded-xl bg-ceri-muda text-ceri">
      <Ikon aria-hidden="true" size={20} />
    </span>
    {nama}
    <ChevronRight aria-hidden="true" size={20} className="ml-auto text-redup" />
  </Link>
);

// Halaman menu di HP, berisi semua yang tidak muat di menu bawah
export default function Lainnya({ pengguna }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4">
      <h1 className="sr-only">Lainnya</h1>
      <Link
        href="/admin/profil"
        className={`flex items-center gap-4 p-4 active:bg-kabut ${KARTU} ${FOKUS}`}
      >
        <FotoProfil pengguna={pengguna} className="size-14 text-xl" />
        <span className="min-w-0">
          <span className="block truncate text-lg font-bold">
            {pengguna.nama || pengguna.email}
          </span>
          <span className="block text-sm text-redup">
            {pengguna.peran === "pemilik" ? "Admin utama" : "Admin tambahan"}
          </span>
        </span>
        <ChevronRight
          aria-hidden="true"
          size={20}
          className="ml-auto shrink-0 text-redup"
        />
      </Link>
      {menuLainnya(pengguna.peran).map((k, i) => (
        <section key={i}>
          {k.nama && (
            <h2 className="px-4 pt-1 pb-2 text-sm font-semibold text-redup">
              {k.nama}
            </h2>
          )}
          <div className={KARTU}>
            {k.isi.map((m) => (
              <Baris key={m.href} {...m} />
            ))}
          </div>
        </section>
      ))}
      <div className={KARTU}>
        <Baris href="/user" nama="Halaman pengguna" Ikon={ArrowLeftRight} />
        <Baris
          href="/"
          nama="Buka website"
          Ikon={ExternalLink}
          kelas="web-laptop:hidden"
        />
        <Baris
          href="/aplikasi"
          nama="Pasang aplikasi"
          Ikon={Download}
          kelas="terpasang:hidden"
        />
      </div>
      <TombolKeluar
        className={`flex min-h-14 items-center justify-center gap-2.5 font-bold text-ceri active:bg-kabut ${KARTU} ${FOKUS}`}
      />
    </div>
  );
}
