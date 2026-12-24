import Link from "next/link";
import { notFound } from "next/navigation";
import HargaTema from "@/components/HargaTema";
import PitaPromo from "@/components/PitaPromo";
import Footer from "@/components/landing/Footer";
import KartuTema from "@/components/landing/KartuTema";
import Kepala from "@/components/landing/Kepala";
import PratinjauTokoh from "@/components/landing/PratinjauTokoh";
import Sampul from "@/components/landing/Sampul";
import { LATAR } from "@/components/landing/latar";
import {
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TOMBOL_GARIS,
  TOMBOL_UTAMA,
  WADAH,
} from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";
import { ambilStatistik, angka } from "@/lib/statistik";
import { TEMA } from "@/lib/tema";
import { BISA_PILIH_TOKOH } from "@/lib/tokoh";

const PASANGAN = {
  wanita: CONTOH.wanita.panggilan,
  pria: CONTOH.pria.panggilan,
  tanggal: CONTOH.tanggal,
};

export const generateStaticParams = () => TEMA.map(({ id }) => ({ id }));

export async function generateMetadata({ params }) {
  const { id } = await params;
  const tema = (await ambilKatalog()).tema.find((t) => t.id === id);
  return tema
    ? { title: `Tema ${tema.nama}, Reka Invitation`, description: tema.cerita }
    : {};
}

function Angka({ nilai, ada, kosong }) {
  return (
    <div className="border-t-2 border-tinta pt-4">
      <dd className="text-[clamp(44px,5vw,68px)] leading-none font-extrabold tracking-[-0.045em]">
        {angka(nilai)}
      </dd>
      <dt className="mt-2 text-redup">{nilai > 0 ? ada : kosong}</dt>
    </div>
  );
}

export default async function DetailTema({ params }) {
  const { id } = await params;
  const katalog = await ambilKatalog();
  const semua = katalog.tema;
  const posisi = semua.findIndex((t) => t.id === id);
  if (posisi === -1) notFound();

  const tema = semua[posisi];
  const statistik = await ambilStatistik(tema.id);
  const lainnya = [...semua.slice(posisi + 1), ...semua.slice(0, posisi)].slice(
    0,
    4,
  );
  const warna = [
    { nama: "Utama", kode: tema.gelap },
    { nama: "Aksen", kode: tema.aksen },
    { nama: "Latar", kode: LATAR[tema.desain] },
  ].filter((w) => w.kode);

  return (
    <div className={fontTema}>
      <PitaPromo {...katalog} />
      <Kepala />

      <main className="leading-[1.55]">
        <section
          className={`${WADAH} grid items-center gap-12 pt-6 pb-20 lg:grid-cols-[1.15fr_1fr] lg:gap-24 lg:pt-10 lg:pb-28`}
        >
          <div className="flex flex-col gap-8">
            <div>
              <p className="font-semibold text-redup">
                {tema.asal ?? tema.kategori}
              </p>
              <h1 className="mt-1 text-[clamp(46px,6.4vw,92px)] leading-none font-extrabold tracking-[-0.05em]">
                {tema.nama}
              </h1>
              <HargaTema
                tarif={tema.tarif}
                segera={!tema.siap}
                lengkap
                className="mt-4 text-2xl"
              />
              <p className="mt-5 max-w-[52ch] text-lg">{tema.cerita}</p>
            </div>

            {tema.siap && (
              <dl className="grid grid-cols-2 gap-x-6">
                <Angka
                  nilai={statistik.undangan}
                  ada="undangan memakai tema ini"
                  kosong="undangan. Jadi yang pertama memakai tema ini."
                />
                <Angka
                  nilai={statistik.tamu}
                  ada="tamu sudah membuka undangannya"
                  kosong="tamu yang membuka undangannya."
                />
              </dl>
            )}

            <div>
              <h2 className="font-bold">Warna</h2>
              <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-3">
                {warna.map((w) => (
                  <li key={w.nama} className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="size-11 rounded-full border border-garis"
                      style={{ backgroundColor: w.kode }}
                    />
                    <span className="leading-tight">
                      <span className="block font-semibold">{w.nama}</span>
                      <span className="text-sm text-redup">{w.kode}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-bold">Cocok untuk</h2>
              <p className="mt-1 max-w-[52ch]">{tema.cocok}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/demo/${tema.id}`}
                className={`${TOMBOL_UTAMA} ${FOKUS}`}
              >
                {tema.siap ? "Lihat demo" : "Lihat sampul"}
              </Link>
              {tema.siap && (
                <Link
                  href={`/coba?tema=${tema.id}`}
                  className={`${TOMBOL_GARIS} ${FOKUS}`}
                >
                  Coba isi sendiri
                </Link>
              )}
              {tema.siap && (
                <Link
                  href={`/register?lanjut=${encodeURIComponent(`/user/buat?tema=${tema.id}`)}`}
                  className={`${TOMBOL_GARIS} ${FOKUS}`}
                >
                  Pakai tema ini
                </Link>
              )}
            </div>
          </div>

          <div
            className="flex justify-center px-4 py-8 lg:py-13"
            style={{ backgroundColor: tema.gelap }}
          >
            {BISA_PILIH_TOKOH.has(tema.desain) ? (
              <PratinjauTokoh tema={tema} pasangan={PASANGAN} />
            ) : (
              <>
                {/* HP: cukup sampulnya, demo dibuka satu layar penuh */}
                <Link
                  href={`/demo/${tema.id}`}
                  aria-label={`Lihat demo ${tema.nama}`}
                  className={`w-[min(74vw,300px)] lg:hidden ${FOKUS_TERANG}`}
                >
                  <Sampul hidup tema={tema} lubang={tema.gelap} {...PASANGAN} />
                </Link>
                <iframe
                  src={`/demo/${tema.id}?bingkai=1`}
                  title={`Demo undangan ${tema.nama}`}
                  loading="lazy"
                  allow="autoplay; encrypted-media"
                  className="hidden h-172 w-85 max-w-full rounded-[42px] border-[9px] border-[#0E0B0C] lg:block"
                  style={{ backgroundColor: tema.gelap }}
                />
              </>
            )}
          </div>
        </section>

        <section className={`${WADAH} pb-20 lg:pb-28`}>
          {lainnya.length > 0 && <h2 className={JUDUL}>Tema lainnya</h2>}
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:gap-x-7">
            {lainnya.map((t) => (
              <KartuTema
                key={t.id}
                tema={t}
                pasangan={PASANGAN}
                ket={t.asal ?? t.kategori}
              />
            ))}
          </ul>
        </section>
      </main>
      <Footer kontak={await ambilKontak()} />
    </div>
  );
}
