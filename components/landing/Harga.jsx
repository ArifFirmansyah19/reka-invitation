import { Check, Minus } from "lucide-react";
import Link from "next/link";
import { HargaCoret } from "@/components/HargaTema";
import { useKatalog } from "@/components/Katalog";
import { tanggalPendek } from "@/lib/harga";
import { fiturPaket } from "@/lib/paket";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import Sampul from "./Sampul";
import { FOKUS, JUDUL, TAUTAN, TOMBOL_KECIL, WADAH } from "./gaya";
import Ringkas from "./Ringkas";

// Satu kalimat yang langsung menggambarkan kelasnya
const KESAN = {
  basic: "Simpel dan manis.",
  classic: "Lebih hidup, lebih banyak foto.",
  premium: "Adat dengan pembuka khusus.",
  luxury: "Paling lengkap, paling banyak geraknya.",
};

// Sampai tiga sampul dari kelas itu, supaya bedanya terlihat tanpa membaca
function Intip({ tema, kelas, className = "" }) {
  const isi = tema
    .filter((t) => t.siap && t.tarif.kelas.id === kelas.id)
    .slice(0, 3);
  return (
    <span aria-hidden="true" className={`flex ${className}`}>
      {isi.map((t, i) => (
        <span
          key={t.id}
          className="block w-12 shrink-0 overflow-hidden rounded-sm shadow-[0_4px_12px_-3px_rgb(31_27_29/0.45)] not-first:-ml-4 lg:w-17 lg:not-first:-ml-5"
          style={{ rotate: `${(i - (isi.length - 1) / 2) * 5}deg` }}
        >
          <Sampul tema={t} wanita="Naya" pria="Raka" tanggal={TANGGAL_CONTOH} />
        </span>
      ))}
    </span>
  );
}

// Ya dan Tidak cukup dengan gambar, tulisannya untuk pembaca layar
function Nilai({ isi }) {
  if (isi && isi !== "Ya") return isi;
  const Ikon = isi ? Check : Minus;
  return (
    <>
      <Ikon
        aria-hidden="true"
        size={20}
        strokeWidth={2.5}
        className={isi ? "text-hijau" : "text-tepi"}
      />
      <span className="sr-only">{isi ?? "Tidak"}</span>
    </>
  );
}

// Isi pokok kelas dalam satu dua baris, untuk HP
const pokok = (p) =>
  [
    p.batas_tamu ? `${p.batas_tamu} tamu` : "Tamu tanpa batas",
    `${p.batas_foto} foto`,
    `tayang ${p.masa_aktif_bulan} bulan`,
    p.dibuatkan_admin && "bisa dibuatkan admin",
  ]
    .filter(Boolean)
    .join(", ");

const latarKolom = (paket) => (paket.utama ? "bg-ceri-muda" : "");

export default function Harga() {
  const { paket: PAKET, tema } = useKatalog();
  return (
    <section id="harga" className={`${WADAH} scroll-mt-0 py-18 lg:py-28`}>
      <h2 className={JUDUL}>Kelas mana yang pas buatmu?</h2>
      <p className="mt-4 mb-10 max-w-[52ch] text-redup">
        <Ringkas hp="Sekali bayar, bukan langganan.">
          Sekali bayar, bukan langganan. Tiap tema punya kelas, dan kelas itu
          yang menentukan harganya. Mencobanya gratis.
        </Ringkas>
      </p>

      {/* Tablet dan desktop */}
      <table className="hidden w-full table-fixed border-separate border-spacing-0 text-left text-base md:table">
        <thead>
          <tr className="align-top">
            <th
              scope="col"
              className="w-[23%] border-b-2 border-tinta py-5 pr-4 align-bottom font-semibold"
            >
              Yang didapat
            </th>
            {PAKET.map((paket) => (
              <th
                key={paket.id}
                scope="col"
                className={`border-b-2 border-tinta p-4 lg:p-5 ${latarKolom(paket)}`}
              >
                <Intip tema={tema} kelas={paket} className="mb-5 pt-1 pl-1" />
                <span className="block text-lg leading-snug font-semibold">
                  {paket.nama}
                </span>
                <span
                  className={`block text-[clamp(19px,2.1vw,27px)] font-extrabold tracking-[-0.035em] ${paket.utama ? "text-ceri" : ""}`}
                >
                  <HargaCoret {...paket.tarif} susun />
                </span>
                {KESAN[paket.id] && (
                  <span className="mt-1.5 block text-sm leading-snug font-normal text-redup">
                    {KESAN[paket.id]}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {fiturPaket(PAKET).map((fitur) => (
            <tr key={fitur.nama}>
              <th
                scope="row"
                className="border-b border-garis py-3.5 pr-4 font-semibold"
              >
                {fitur.nama}
              </th>
              {PAKET.map((paket, i) => (
                <td
                  key={paket.id}
                  className={`border-b border-garis px-4 py-3.5 lg:px-5 ${latarKolom(paket)} ${fitur.nilai[i] ? "" : "text-redup"}`}
                >
                  <Nilai isi={fitur.nilai[i]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td />
            {PAKET.map((paket) => (
              <td
                key={paket.id}
                className={`px-4 py-5 lg:px-5 ${latarKolom(paket)}`}
              >
                <Link
                  href={`/tema?kelas=${paket.id}`}
                  aria-label={`Lihat tema kelas ${paket.nama}`}
                  className={`${paket.utama ? TOMBOL_KECIL : TAUTAN} ${FOKUS}`}
                >
                  Lihat {paket.jumlahTema} tema
                </Link>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>

      {/* HP */}
      <ul className="md:hidden">
        {PAKET.map((paket) => (
          <li
            key={paket.id}
            className={`relative flex flex-col items-start gap-2.5 border-t-2 border-tinta py-6 ${paket.utama ? "bg-ceri-muda px-4.5" : ""}`}
          >
            <Intip
              tema={tema}
              kelas={paket}
              className="absolute top-7 right-3"
            />
            <h3 className="text-xl font-bold tracking-[-0.02em]">
              {paket.nama}
            </h3>
            <p
              className={`text-4xl leading-[1.1] font-extrabold tracking-[-0.035em] ${paket.utama ? "text-ceri" : ""}`}
            >
              <HargaCoret {...paket.tarif} susun />
            </p>
            {paket.tarif.promo && (
              <p className="font-semibold text-ceri">
                Promo {paket.tarif.promo.nama}, sampai{" "}
                {tanggalPendek(paket.tarif.promo.selesai)}
              </p>
            )}
            {KESAN[paket.id] && (
              <p className="font-semibold">{KESAN[paket.id]}</p>
            )}
            <p className="text-redup">{pokok(paket)}</p>
            <Link
              href={`/tema?kelas=${paket.id}`}
              className={`${paket.utama ? TOMBOL_KECIL : TAUTAN} ${FOKUS}`}
            >
              Lihat {paket.jumlahTema} tema
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
