import Link from "next/link";
import Bantuan from "@/components/Bantuan";
import Footer from "@/components/landing/Footer";
import Kepala from "@/components/landing/Kepala";
import {
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TOMBOL_TERANG,
  WADAH,
} from "@/components/landing/gaya";
import { isiBantuan } from "@/lib/bantuan";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { penyediaAktif } from "@/lib/supabase";

export const metadata = {
  title: "Bantuan, Reka Invitation",
  description:
    "Cara daftar, pesan, bayar, menayangkan undangan, mengirim ke tamu, dan memakai RekaBooth.",
};

export default async function HalamanBantuan() {
  const [katalog, google] = await Promise.all([
    ambilKatalog(),
    penyediaAktif("google"),
  ]);
  const kontak = katalog.admin.filter((a) => a.whatsapp);
  const pesan = "Halo, saya butuh bantuan soal undangan saya di Reka.";
  return (
    <div className="leading-[1.55]">
      <Kepala />
      <Bantuan kelompok={isiBantuan({ ...katalog, google })} />
      <section className="bg-ceri text-white">
        <div
          className={`${WADAH} flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-14 lg:py-18`}
        >
          <h2 className={`${JUDUL} max-w-[18ch]`}>Belum ketemu jawabannya?</h2>
          <div className="flex flex-wrap gap-3">
            {kontak.length ? (
              kontak.map((a) => (
                <a
                  key={a.whatsapp}
                  href={tautanWhatsApp(a.whatsapp, pesan)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
                >
                  WhatsApp {a.nama}
                </a>
              ))
            ) : (
              <Link href="/" className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}>
                Chat admin di halaman depan
              </Link>
            )}
          </div>
        </div>
      </section>
      <Footer kontak={await ambilKontak()} />
    </div>
  );
}
