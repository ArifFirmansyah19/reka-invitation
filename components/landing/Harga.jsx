import Link from "next/link";
import { useKatalog } from "@/components/Katalog";
import { fiturPaket, rupiah } from "@/lib/paket";
import {
  FOKUS,
  JUDUL,
  TAUTAN,
  TOMBOL_KECIL,
  TOMBOL_UTAMA,
  WADAH,
} from "./gaya";

const latarKolom = (paket) => (paket.utama ? "bg-ceri-muda" : "");

export default function Harga() {
  const { paket: PAKET } = useKatalog();
  return (
    <section
      id="harga"
      className={`${WADAH} scroll-mt-0 py-20 text-[17px] lg:py-32`}
    >
      <h2 className={JUDUL}>Harga sekali bayar, bukan langganan.</h2>
      <p className="mt-3.5 mb-8 max-w-[52ch] text-redup">
        Semua tema bisa dicoba gratis. Paket dipilih saat undangan mau
        ditayangkan.
      </p>

      {/* Tablet dan desktop */}
      <table className="hidden w-full table-fixed border-separate border-spacing-0 text-left text-base md:table">
        <thead>
          <tr className="align-bottom">
            <th
              scope="col"
              className="w-[28%] border-b-2 border-tinta py-5 pr-4 font-semibold"
            >
              Yang didapat
            </th>
            {PAKET.map((paket) => (
              <th
                key={paket.id}
                scope="col"
                className={`border-b-2 border-tinta p-4 lg:p-5 ${latarKolom(paket)}`}
              >
                <span className="block text-lg leading-snug font-semibold">
                  {paket.nama}
                </span>
                <span
                  className={`block text-[clamp(24px,2.4vw,30px)] font-extrabold tracking-[-0.035em] ${paket.utama ? "text-ceri" : ""}`}
                >
                  {rupiah(paket.harga)}
                </span>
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
                  {fitur.nilai[i] ?? "Tidak"}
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
                  href="/register"
                  aria-label={`Pilih paket ${paket.nama}`}
                  className={`${paket.utama ? TOMBOL_KECIL : TAUTAN} ${FOKUS}`}
                >
                  {paket.utama ? "Pilih paket ini" : `Pilih ${paket.nama}`}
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
            className={`flex flex-col items-start gap-2.5 border-t-2 border-tinta py-6 ${paket.utama ? "bg-ceri-muda px-4.5" : ""}`}
          >
            <h3 className="text-xl font-bold tracking-[-0.02em]">
              {paket.nama}
            </h3>
            <p
              className={`text-[34px] leading-[1.1] font-extrabold tracking-[-0.035em] ${paket.utama ? "text-ceri" : ""}`}
            >
              {rupiah(paket.harga)}
            </p>
            <p className="text-redup">{paket.ringkas}</p>
            <Link
              href="/register"
              className={`${paket.utama ? TOMBOL_UTAMA : TAUTAN} ${FOKUS}`}
            >
              {paket.utama ? "Pilih paket ini" : `Pilih ${paket.nama}`}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
