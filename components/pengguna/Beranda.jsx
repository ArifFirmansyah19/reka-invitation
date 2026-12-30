import {
  ChevronRight,
  CircleCheckBig,
  FilePenLine,
  Palette,
  ShieldCheck,
  SquarePen,
} from "lucide-react";
import Link from "next/link";
import { Kepala } from "@/components/admin/Bagian";
import { FOKUS } from "@/components/landing/gaya";
import KartuSaya from "./KartuSaya";
import { langkah } from "./langkah";

const TEMPAT = [
  {
    href: "/user/tema",
    nama: "Lihat tema",
    ket: "Contoh semua tema",
    Ikon: Palette,
    warna: "bg-ceri-muda text-ceri",
  },
  {
    href: "/user/buat",
    nama: "Buat undangan",
    ket: "Isi data dan foto",
    Ikon: SquarePen,
    warna: "bg-biru-muda text-biru-tua",
  },
  {
    href: "/user/draf",
    nama: "Draf undangan",
    ket: "Belum tayang",
    Ikon: FilePenLine,
    warna: "bg-kuning-muda text-kuning-tua",
    jumlah: "draf",
  },
  {
    href: "/user/aktif",
    nama: "Undangan aktif",
    ket: "Bisa dibuka tamu",
    Ikon: CircleCheckBig,
    warna: "bg-hijau-muda text-hijau-tua",
    jumlah: "aktif",
  },
];

// Halaman pertama pelanggan: empat tempat, lalu undangan yang masih perlu
// dikerjakan
// ajakWa: nomornya belum diverifikasi, padahal kode lewat WhatsApp sudah aktif
export default function Beranda({ undangan, ajakWa = false }) {
  const jumlah = {
    draf: undangan.filter((u) => ["draf", "menunggu"].includes(u.keadaan))
      .length,
    aktif: undangan.filter((u) => u.keadaan === "aktif").length,
  };
  const lanjut = undangan.find((u) => langkah(u).penting) ?? undangan[0];
  return (
    <>
      <Kepala judul="Undangan saya" />
      {ajakWa && (
        <Link
          href="/user/akun"
          className={`mb-4 flex items-center gap-3.5 rounded-2xl bg-hijau-muda p-4 text-hijau-gelap ${FOKUS}`}
        >
          <ShieldCheck aria-hidden="true" size={24} className="shrink-0" />
          <span className="min-w-0 flex-1 leading-snug">
            <span className="block font-bold">Verifikasi nomor WhatsApp</span>
            <span className="block text-[15px]">
              Supaya bisa menerima kode kalau lupa kata sandi.
            </span>
          </span>
          <ChevronRight aria-hidden="true" size={20} className="shrink-0" />
        </Link>
      )}
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {TEMPAT.map(({ href, nama, ket, Ikon, warna, jumlah: id }) => (
          <li key={href}>
            <Link
              href={href}
              className={`relative flex h-full flex-col rounded-2xl bg-white p-4 transition-colors hover:bg-ceri-muda active:bg-ceri-muda lg:border lg:border-garis lg:p-5 ${FOKUS}`}
            >
              <span
                className={`mb-4 grid size-12 place-items-center rounded-xl ${warna}`}
              >
                <Ikon aria-hidden="true" size={24} />
              </span>
              <span className="text-lg leading-tight font-bold tracking-[-0.01em]">
                {nama}
              </span>
              <span className="text-sm text-redup">{ket}</span>
              {id ? (
                <span className="absolute top-4 right-4 text-3xl leading-none font-bold tracking-[-0.03em]">
                  {jumlah[id]}
                  <span className="sr-only"> undangan</span>
                </span>
              ) : (
                <ChevronRight
                  aria-hidden="true"
                  size={20}
                  className="absolute top-5 right-4 text-redup"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>
      {lanjut ? (
        <section className="mt-7 lg:mt-10">
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            {langkah(lanjut).penting ? "Lanjutkan" : "Undangan terakhir"}
          </h2>
          <ul className="grid gap-3 lg:grid-cols-2">
            <KartuSaya u={lanjut} />
          </ul>
        </section>
      ) : (
        <section className="mt-5 rounded-3xl bg-ceri-tua p-6 text-white lg:mt-8 lg:p-8">
          <h2 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance">
            Buat undangan pertamamu
          </h2>
          <p className="mt-2 max-w-[48ch] text-white/85">
            Pilih tema, isi nama dan tanggal, lalu lihat hasilnya. Bayarnya
            nanti, saat undangan mau ditayangkan.
          </p>
          <Link
            href="/user/buat"
            className="mt-5 inline-flex min-h-13 items-center rounded-xl bg-white px-6 font-bold text-tinta outline-offset-3 hover:bg-kabut focus-visible:outline-3 focus-visible:outline-white"
          >
            Mulai buat
          </Link>
        </section>
      )}
    </>
  );
}
