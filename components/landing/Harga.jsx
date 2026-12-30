import { Check, ChevronDown, Landmark, Minus, Zap } from "lucide-react";
import Link from "next/link";
import { HargaCoret } from "@/components/HargaTema";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { tanggalPendek } from "@/lib/harga";
import { fiturPaket } from "@/lib/paket";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import Sampul from "./Sampul";
import { FOKUS, JUDUL, TAUTAN, TOMBOL_KECIL, WADAH } from "./gaya";
import Ringkas from "./Ringkas";

// Satu kalimat yang langsung menggambarkan kelasnya
const kesan = (kata) => ({
  basic: kata("Simpel dan manis.", "Simple and sweet."),
  classic: kata(
    "Lebih hidup, tamu tanpa batas.",
    "More life, unlimited guests.",
  ),
  premium: kata(
    "Adat dengan pembuka khusus.",
    "Traditional, with a grand opening.",
  ),
  luxury: kata(
    "Paling lengkap, paling banyak geraknya.",
    "The fullest, with the most motion.",
  ),
});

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
  const kata = useKata();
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
      <span className="sr-only">
        {isi ? kata("Ya", "Yes") : kata("Tidak", "No")}
      </span>
    </>
  );
}

// Isi pokok kelas dalam satu dua baris, untuk HP
const pokok = (p, kata) =>
  [
    p.batas_tamu
      ? kata(`${p.batas_tamu} tamu`, `${p.batas_tamu} guests`)
      : kata("Tamu tanpa batas", "Unlimited guests"),
    kata(`${p.batas_foto} foto`, `${p.batas_foto} photos`),
    kata(
      `tayang ${p.masa_aktif_bulan} bulan`,
      `online for ${p.masa_aktif_bulan} months`,
    ),
    p.dibuatkan_admin &&
      kata(
        `edit sendiri atau dibuatkan admin dengan ${p.revisi} kali revisi`,
        `do it yourself or let us, with ${p.revisi} revisions`,
      ),
  ]
    .filter(Boolean)
    .join(", ");

const bayar = (kata) => [
  {
    Ikon: Landmark,
    nama: kata("Transfer manual", "Manual transfer"),
    ket: kata(
      "Bank, e-wallet, atau QRIS. Kirim buktinya, biasanya dicek di hari yang sama.",
      "Bank, e-wallet, or QRIS. Send the receipt, usually checked the same day.",
    ),
  },
  {
    Ikon: Zap,
    nama: kata("Bayar otomatis", "Instant payment"),
    ket: kata(
      "Langsung lunas, tanpa kirim bukti.",
      "Confirmed right away, no receipt needed.",
    ),
    segera: true,
  },
];

// Tabel yang sama untuk HP. Nama barisnya ditaruh di atas isinya, jadi empat
// kelas tetap muat tanpa digeser ke samping.
function Bandingkan({ paket }) {
  const kata = useKata();
  return (
    <details className="group md:hidden">
      <summary
        className={`w-full list-none [&::-webkit-details-marker]:hidden ${TAUTAN} ${FOKUS}`}
      >
        {kata("Bandingkan paket", "Compare packages")}
        <ChevronDown
          aria-hidden="true"
          size={20}
          className="transition-transform group-open:rotate-180"
        />
      </summary>
      <table className="mt-4 w-full table-fixed border-separate border-spacing-0 text-left text-sm leading-snug">
        <thead>
          <tr>
            {paket.map((p) => (
              <th
                key={p.id}
                scope="col"
                className={`border-b-2 border-tinta px-2 py-3 text-base font-bold ${latarKolom(p)} ${p.utama ? "text-ceri" : ""}`}
              >
                {p.nama}
              </th>
            ))}
          </tr>
        </thead>
        {fiturPaket(paket, kata).map((fitur) => (
          <tbody key={fitur.nama}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={paket.length}
                className="px-2 pt-3.5 pb-1 text-base font-semibold"
              >
                {fitur.nama}
              </th>
            </tr>
            <tr className="align-top">
              {paket.map((p, i) => (
                <td
                  key={p.id}
                  className={`border-b border-garis px-2 pt-1.5 pb-3 ${latarKolom(p)}`}
                >
                  <Nilai isi={fitur.nilai[i]} />
                </td>
              ))}
            </tr>
          </tbody>
        ))}
      </table>
    </details>
  );
}

function CaraBayar() {
  const kata = useKata();
  return (
    <div className="mt-8 grid gap-x-8 gap-y-6 border-t-2 border-tinta pt-6 md:mt-12 md:grid-cols-[1.15fr_1fr_1fr] md:pt-8">
      <div>
        <h3 className="text-2xl font-bold tracking-[-0.03em]">
          {kata("Cara bayar", "How to pay")}
        </h3>
        <p className="mt-1.5 max-w-[34ch] text-redup">
          {kata(
            "Belum tayang? Uangmu bisa kembali penuh.",
            "Not live yet? You can get a full refund.",
          )}
        </p>
        <Link
          href="/ketentuan#uang-kembali"
          className={`mt-3 max-md:hidden ${TAUTAN} ${FOKUS}`}
        >
          {kata("Baca aturannya", "Read the terms")}
        </Link>
      </div>
      {bayar(kata).map(({ Ikon, nama, ket, segera }) => (
        <div key={nama} className="flex gap-3.5">
          <Ikon aria-hidden="true" size={24} className="mt-0.5 shrink-0" />
          <div>
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-lg font-bold">
              {nama}
              {segera && (
                <span className="rounded bg-kuning px-2 py-0.5 text-sm leading-snug">
                  {kata("Segera hadir", "Coming soon")}
                </span>
              )}
            </p>
            <p className="mt-0.5 max-w-[38ch] text-redup">{ket}</p>
          </div>
        </div>
      ))}
      <Link
        href="/ketentuan#uang-kembali"
        className={`md:hidden ${TAUTAN} ${FOKUS}`}
      >
        {kata("Aturan uang kembali", "Refund terms")}
      </Link>
    </div>
  );
}

const latarKolom = (paket) => (paket.utama ? "bg-ceri-muda" : "");

export default function Harga() {
  const kata = useKata();
  const KESAN = kesan(kata);
  const { paket: PAKET, tema } = useKatalog();
  return (
    <section id="harga" className={`${WADAH} scroll-mt-0 py-18 lg:py-28`}>
      <h2 className={JUDUL}>
        {kata("Paket mana yang pas buatmu?", "Which package fits you?")}
      </h2>
      <p className="mt-4 mb-10 max-w-[52ch] text-redup">
        <Ringkas
          hp={kata(
            "Sekali bayar, bukan langganan.",
            "Pay once, no subscription.",
          )}
        >
          {kata(
            "Sekali bayar, bukan langganan. Harganya mengikuti paket tema yang kamu pilih. Mencobanya gratis.",
            "Pay once, no subscription. The price follows the package of the theme you pick. Trying it is free.",
          )}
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
              {kata("Yang didapat", "What you get")}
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
          {fiturPaket(PAKET, kata).map((fitur) => (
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
                  aria-label={kata(
                    `Lihat tema paket ${paket.nama}`,
                    `See ${paket.nama} themes`,
                  )}
                  className={`${paket.utama ? TOMBOL_KECIL : TAUTAN} ${FOKUS}`}
                >
                  {kata(
                    `Lihat ${paket.jumlahTema} tema`,
                    `See ${paket.jumlahTema} themes`,
                  )}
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
                Promo {paket.tarif.promo.nama}, {kata("sampai", "until")}{" "}
                {tanggalPendek(paket.tarif.promo.selesai)}
              </p>
            )}
            {KESAN[paket.id] && (
              <p className="font-semibold">{KESAN[paket.id]}</p>
            )}
            <p className="text-redup">{pokok(paket, kata)}</p>
            <Link
              href={`/tema?kelas=${paket.id}`}
              className={`${paket.utama ? TOMBOL_KECIL : TAUTAN} ${FOKUS}`}
            >
              {kata(
                `Lihat ${paket.jumlahTema} tema`,
                `See ${paket.jumlahTema} themes`,
              )}
            </Link>
          </li>
        ))}
      </ul>
      <Bandingkan paket={PAKET} />
      <CaraBayar />
    </section>
  );
}
