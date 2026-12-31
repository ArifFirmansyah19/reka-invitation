import { FileText } from "lucide-react";
import { Ajakan, Kepala, Status } from "@/components/admin/Bagian";
import { TombolAksi } from "@/components/admin/Formulir";
import { rupiah } from "@/lib/paket";
import { uraiTanggal } from "@/lib/tanggal";
import UnduhInvoice from "./UnduhInvoice";
import { hapusInvoiceSaya } from "./aksi";

function Invoice({ id, isi }) {
  return (
    <li className="flex flex-col rounded-2xl bg-white p-5 lg:border lg:border-garis lg:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
            {isi.pasangan}
          </h2>
          <p className="mt-1 text-sm text-redup">
            {isi.kode}, {uraiTanggal(isi.dibayar).pendek}
          </p>
        </div>
        <Status id="lunas" />
      </div>
      <dl className="mt-4 border-y border-garis py-3">
        {isi.baris.map((b, i) => (
          <div key={i} className="flex justify-between gap-4 py-1">
            <dt className="min-w-0 wrap-anywhere text-redup">{b.nama}</dt>
            <dd
              className={`whitespace-nowrap tabular-nums ${b.harga < 0 ? "text-hijau-tua" : ""}`}
            >
              {b.harga < 0 ? `-${rupiah(-b.harga)}` : rupiah(b.harga)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="flex items-baseline justify-between gap-4 pt-3 pb-5 font-extrabold tracking-[-0.02em]">
        Total
        <span className="text-2xl tabular-nums">{rupiah(isi.total)}</span>
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2.5">
        <UnduhInvoice id={id} kode={isi.kode} />
        <TombolAksi
          aksi={hapusInvoiceSaya}
          data={{ id }}
          gaya="teks"
          label={`Hapus invoice ${isi.kode}`}
          yakin={`Hapus invoice ${isi.kode} dari daftarmu? Undangan dan pembayaranmu tidak berubah.`}
        >
          Hapus
        </TombolAksi>
      </div>
    </li>
  );
}

// Invoice terbit sendiri begitu pembayarannya diterima
export default function DaftarInvoice({ daftar }) {
  return (
    <>
      <Kepala judul="Invoice" />
      {daftar.length ? (
        <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
          {daftar.map((d) => (
            <Invoice key={d.id} {...d} />
          ))}
        </ul>
      ) : (
        <Ajakan
          Ikon={FileText}
          judul="Belum ada invoice"
          href="/user/bayar"
          tombol="Buka Keranjang"
        >
          Invoice muncul di sini setelah pembayaranmu diterima admin.
        </Ajakan>
      )}
    </>
  );
}
