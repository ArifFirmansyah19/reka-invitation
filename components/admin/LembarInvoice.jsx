import { BENTUK, Lambang } from "@/components/landing/Logo";
import { rupiah } from "@/lib/paket";
import { tambahanInvoice } from "@/lib/tagihan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { nomorInvoice } from "./Bagian";

// Rekening aktif ditulis berurutan, lalu pesan tambahan dari Pengaturan
export const tulisCaraBayar = (rekening, tambahan = "") =>
  [
    ...rekening
      .filter((r) => r.aktif)
      .map((r) =>
        r.jenis === "qris"
          ? `${r.nama}, kodenya ada di halaman pembayaran`
          : `${r.nama} ${r.nomor} atas nama ${r.atas_nama}`,
      ),
    tambahan,
  ]
    .filter(Boolean)
    .join("\n");

// Tanda air di belakang isi invoice, ikut tercetak
const TandaAir = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 400 200"
    className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-[min(92%,560px)] -translate-y-1/2 fill-ceri opacity-[0.075] [print-color-adjust:exact]"
  >
    <g transform="rotate(-18 200 100)">
      <path
        fillRule="evenodd"
        d={BENTUK}
        transform="translate(164 14) scale(1.1)"
      />
      <text
        x="200"
        y="132"
        textAnchor="middle"
        fontSize="44"
        fontWeight="800"
        letterSpacing="-1.5"
      >
        reka.invitation
      </text>
    </g>
  </svg>
);

// Isi invoice, dipakai di halaman Invoice dan di halaman cetak. tandaKosong
// mengingatkan admin kalau cara bayar belum diisi, tidak dipakai saat dicetak.
export default function LembarInvoice({ p, caraBayar, tandaKosong = false }) {
  const lunas = Boolean(p.lunas_pada);
  const batal = p.status === "batal";
  const potongan = Math.max(0, p.harga_normal - p.harga);
  const tambahan = tambahanInvoice(p);
  const total = tambahan.reduce((n, t) => n + t.harga, p.harga);
  return (
    <article className="@container relative isolate">
      <TandaAir />
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b-2 border-tinta pb-6">
        <p className="flex items-center gap-3 text-2xl font-extrabold tracking-[-0.04em]">
          <Lambang className="size-12 [print-color-adjust:exact]" />
          Reka Invitation
        </p>
        <div className="@md:text-right">
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Invoice</h2>
          <p>{nomorInvoice(p)}</p>
        </div>
      </header>

      <div className="grid gap-6 py-7 @md:grid-cols-2">
        <div>
          <p className="text-redup">Untuk</p>
          <p className="text-lg font-bold">{p.nama}</p>
          {p.email && <p className="break-all">{p.email}</p>}
          {p.whatsapp && <p>+{p.whatsapp}</p>}
        </div>
        <div className="@md:text-right">
          <p className="text-redup">Tanggal pesan</p>
          <p className="font-semibold">{uraiTanggal(p.masuk).pendek}</p>
          <p className="mt-3 text-redup">Status</p>
          <p
            className={`text-lg font-bold ${lunas ? "text-hijau-tua" : "text-ceri"}`}
          >
            {lunas ? "Lunas" : batal ? "Dibatalkan" : "Belum dibayar"}
          </p>
          {lunas && (
            <p>
              {uraiTanggal(hariJakarta(p.lunas_pada)).pendek}
              {p.metode_bayar && `, ${p.metode_bayar}`}
            </p>
          )}
        </div>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="border-y border-tinta">
            <th scope="col" className="py-3 pr-4 font-semibold">
              Pesanan
            </th>
            <th scope="col" className="py-3 text-right font-semibold">
              Harga
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-garis align-top">
            <td className="py-4 pr-4">
              <span className="block font-bold">Undangan {p.paket_nama}</span>
              Undangan online {p.pasangan}, tayang {p.masa_aktif_bulan} bulan
            </td>
            <td className="py-4 text-right whitespace-nowrap">
              {rupiah(p.harga + potongan)}
            </td>
          </tr>
          {potongan > 0 && (
            <tr className="border-b border-garis">
              <td className="py-3 pr-4">
                {p.promo_nama ? `Promo ${p.promo_nama}` : "Potongan khusus"}
              </td>
              <td className="py-3 text-right whitespace-nowrap">
                -{rupiah(potongan)}
              </td>
            </tr>
          )}
          {tambahan.map((t) => (
            <tr key={t.id} className="border-b border-garis">
              <td className="py-3 pr-4 font-bold">
                {t.nama}
                {t.pilihan?.length > 0 && (
                  <span className="block font-normal">
                    {t.pilihan.length} template
                  </span>
                )}
              </td>
              <td className="py-3 text-right whitespace-nowrap">
                {rupiah(t.harga)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="text-xl font-bold">
            <th scope="row" className="py-4 pr-4">
              Total
            </th>
            <td className="py-4 text-right whitespace-nowrap">
              {rupiah(total)}
            </td>
          </tr>
        </tfoot>
      </table>

      {!lunas && !batal && (caraBayar || tandaKosong) && (
        <section className="mt-6 border-t border-garis pt-6">
          <h2 className="font-bold">Cara bayar</h2>
          <p className="mt-1 whitespace-pre-line">
            {caraBayar ||
              "Belum ada rekening. Pemilik bisa menambahkannya di menu Pembayaran."}
          </p>
        </section>
      )}
      <p className="mt-10 text-redup">
        Terima kasih sudah memilih Reka untuk hari bahagiamu.
      </p>
    </article>
  );
}
