import { BENTUK } from "@/components/landing/Logo";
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

const CETAK = "[print-color-adjust:exact]";

// Tanda air di belakang isi invoice, ikut tercetak
const TandaAir = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 400 200"
    className={`pointer-events-none absolute inset-x-0 top-1/2 -z-10 w-full -translate-y-1/2 fill-ceri opacity-[0.07] ${CETAK}`}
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

// Tepi kertas struk yang bergerigi, seperti baru disobek dari mesinnya
const GIGI = 24;
const TEPI = Array.from(
  { length: GIGI },
  (_, i) => `L${i * 20 + 10} 12L${(i + 1) * 20} 0`,
).join("");
const Sobekan = ({ atas = false }) => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${GIGI * 20} 13`}
    preserveAspectRatio="none"
    className={`block h-2.5 w-full ${CETAK} ${atas ? "-mb-px -scale-y-100 fill-ceri" : "-mt-px fill-white stroke-garis"}`}
  >
    <path
      d={`M0 0${TEPI}`}
      vectorEffect="non-scaling-stroke"
      strokeLinejoin="round"
    />
  </svg>
);

// Garis lipat: putus-putus dengan lubang setengah lingkaran di kedua sisi
const Lubang = ({ sisi }) => (
  <span
    className={`absolute top-1/2 h-5 w-2.5 -translate-y-1/2 border border-garis bg-(--meja) ${CETAK} ${sisi}`}
  />
);
const Lipatan = () => (
  <div
    aria-hidden="true"
    className="relative -mx-6 h-5 @min-[420px]:-mx-8 before:absolute before:inset-x-5 before:top-1/2 before:border-t-2 before:border-dashed before:border-garis"
  >
    <Lubang sisi="-left-px rounded-r-full border-l-(--meja)" />
    <Lubang sisi="-right-px rounded-l-full border-r-(--meja)" />
  </div>
);

const Data = ({ nama, children }) => (
  <div className="flex justify-between gap-5">
    <dt className="shrink-0 text-redup">{nama}</dt>
    <dd className="min-w-0 text-right font-semibold wrap-anywhere">
      {children}
    </dd>
  </div>
);

// Titik-titik penghubung nama barang dan harganya
const Butir = ({ nama, ket, harga }) => (
  <div className="flex items-baseline gap-2 py-2">
    <dt className="min-w-0 font-bold">
      {nama}
      {ket && (
        <span className="block text-sm font-normal text-redup">{ket}</span>
      )}
    </dt>
    <span
      aria-hidden="true"
      className="min-w-3 flex-1 border-b-2 border-dotted border-garis"
    />
    <dd className="font-semibold whitespace-nowrap tabular-nums">{harga}</dd>
  </div>
);

const Cap = ({ children, warna }) => (
  <p
    className={`shrink-0 -rotate-8 rounded-lg border-3 px-3 py-1 text-xl font-extrabold tracking-[-0.01em] outline-1 -outline-offset-6 ${CETAK} ${warna}`}
  >
    {children}
  </p>
);

// Isi invoice berbentuk struk, dipakai di halaman Invoice dan di halaman cetak.
// tandaKosong mengingatkan admin kalau cara bayar belum diisi, tidak dipakai
// saat dicetak. --meja adalah warna di belakang kertasnya.
export default function LembarInvoice({ p, caraBayar, tandaKosong = false }) {
  const lunas = Boolean(p.lunas_pada);
  const batal = p.status === "batal";
  const potongan = Math.max(0, p.harga_normal - p.harga);
  const tambahan = tambahanInvoice(p);
  const total = tambahan.reduce((n, t) => n + t.harga, p.harga);
  const bayar =
    caraBayar ||
    (tandaKosong &&
      "Belum ada rekening. Pemilik bisa menambahkannya di menu Pembayaran.");
  return (
    <article className="@container mx-auto w-full max-w-[460px] break-inside-avoid text-[15px] leading-normal text-tinta print:[--meja:#fff]">
      <Sobekan atas />
      <header className={`bg-ceri px-6 pt-5 pb-6 text-white ${CETAK}`}>
        <div className="flex items-center justify-center gap-2.5">
          <svg
            aria-hidden="true"
            viewBox="12 9 43 46"
            className="h-9 fill-white"
          >
            <path fillRule="evenodd" d={BENTUK} />
          </svg>
          <p className="text-[26px] leading-none font-extrabold tracking-[-0.045em]">
            Reka Invitation
          </p>
        </div>
      </header>
      <div className="relative isolate overflow-clip border-x border-garis bg-white px-6 pb-5 @min-[420px]:px-8">
        <TandaAir />
        <div className="pt-6 pb-3 text-center">
          <p className="text-redup">Undangan pernikahan</p>
          <h2 className="mt-1 text-[28px] leading-tight font-bold tracking-[-0.035em] text-balance wrap-anywhere">
            {p.pasangan}
          </h2>
        </div>

        <dl className="grid gap-1.5 py-3">
          <Data nama="Invoice">{nomorInvoice(p)}</Data>
          <Data nama="Tanggal">{uraiTanggal(p.masuk).pendek}</Data>
          <Data nama="Pemesan">{p.nama}</Data>
          {p.email && <Data nama="Email">{p.email}</Data>}
          {p.whatsapp && <Data nama="WhatsApp">+{p.whatsapp}</Data>}
        </dl>

        <Lipatan />

        <dl className="mt-2">
          <Butir
            nama={`Undangan ${p.paket_nama}`}
            ket={`Tayang ${p.masa_aktif_bulan} bulan`}
            harga={rupiah(p.harga + potongan)}
          />
          {tambahan.map((t) => (
            <Butir
              key={t.id}
              nama={t.nama}
              ket={t.pilihan?.length > 0 && `${t.pilihan.length} template`}
              harga={rupiah(t.harga)}
            />
          ))}
          {potongan > 0 && (
            <Butir
              nama={p.promo_nama ? `Promo ${p.promo_nama}` : "Potongan"}
              harga={`-${rupiah(potongan)}`}
            />
          )}
          <div className="flex items-baseline justify-between gap-4 pt-4 pb-3 font-extrabold tracking-[-0.03em]">
            <dt className="text-xl">Total</dt>
            <dd className="text-[28px] leading-none whitespace-nowrap tabular-nums">
              {rupiah(total)}
            </dd>
          </div>
        </dl>

        <Lipatan />

        <div className="flex min-h-22 items-center justify-between gap-5 py-3">
          <div className="min-w-0">
            {lunas ? (
              <>
                <p className="text-redup">Dibayar</p>
                <p className="font-semibold">
                  {uraiTanggal(hariJakarta(p.lunas_pada)).pendek}
                </p>
                {p.metode_bayar && <p>{p.metode_bayar}</p>}
              </>
            ) : batal ? (
              <p>Pesanan ini dibatalkan, tidak perlu dibayar.</p>
            ) : (
              <p className="text-redup">{bayar ? "Bayar ke" : "Status"}</p>
            )}
          </div>
          <Cap
            warna={lunas ? "text-hijau" : batal ? "text-redup" : "text-ceri"}
          >
            {lunas ? "Lunas" : batal ? "Batal" : "Belum lunas"}
          </Cap>
        </div>

        {!lunas && !batal && bayar && (
          <p className="pb-5 font-semibold whitespace-pre-line wrap-anywhere">
            {bayar}
          </p>
        )}

        <p className="border-t-2 border-dashed border-garis pt-4 text-center text-balance">
          Terima kasih sudah memilih Reka untuk hari bahagiamu.
        </p>
      </div>
      <Sobekan />
    </article>
  );
}
