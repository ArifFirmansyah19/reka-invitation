import Link from "next/link";
import Footer from "@/components/landing/Footer";
import Kepala from "@/components/landing/Kepala";
import {
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TAUTAN,
  TOMBOL_TERANG,
  WADAH,
} from "@/components/landing/gaya";
import { BERLAKU } from "@/lib/aturan";
import { tautanWhatsApp } from "@/lib/kontak";

// Halaman Ketentuan dan Privasi. pesan adalah kalimat pembuka di WhatsApp.
export default function Aturan({
  judul,
  ket,
  bagian,
  lain,
  admin,
  kontak,
  pesan,
}) {
  const wa = admin.filter((a) => a.whatsapp);
  return (
    <div className="leading-[1.55]">
      <Kepala />
      <main>
        <div className="bg-biru-lembut">
          <div className={`${WADAH} pt-8 pb-10 lg:pt-14 lg:pb-16`}>
            <h1 className="text-[clamp(40px,6vw,84px)] leading-[0.95] font-extrabold tracking-[-0.05em]">
              {judul}
            </h1>
            <p className="mt-4 max-w-[52ch] text-lg text-pretty">{ket}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href={lain[0]} className={`${TAUTAN} ${FOKUS}`}>
                {lain[1]}
              </Link>
              <p>Berlaku sejak {BERLAKU}</p>
            </div>
          </div>
        </div>
        <div className={`${WADAH} pt-2 pb-16 lg:pt-6 lg:pb-24`}>
          {bagian.map((b) => (
            <section
              key={b.id}
              id={b.id}
              aria-labelledby={`judul-${b.id}`}
              className="grid scroll-mt-4 gap-x-16 gap-y-3 border-b border-tinta/20 py-8 last:border-0 lg:grid-cols-[1fr_1.7fr] lg:py-10"
            >
              <h2
                id={`judul-${b.id}`}
                className="text-2xl leading-tight font-bold tracking-[-0.03em] text-balance lg:text-3xl"
              >
                {b.judul}
              </h2>
              <div className="max-w-[64ch] text-lg text-pretty">
                {b.isi.map((p) => (
                  <p key={p} className="mb-3 last:mb-0">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <section className="bg-ceri text-white">
        <div
          className={`${WADAH} flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-14 lg:py-18`}
        >
          <h2 className={`${JUDUL} max-w-[18ch]`}>Ada yang mau ditanyakan?</h2>
          <div className="flex flex-wrap gap-3">
            {wa.length ? (
              wa.map((a) => (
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
              <Link
                href="/bantuan"
                className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
              >
                Buka Bantuan
              </Link>
            )}
          </div>
        </div>
      </section>
      <Footer kontak={kontak} />
    </div>
  );
}
