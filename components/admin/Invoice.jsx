import Link from "next/link";
import { hariJakarta } from "@/lib/tanggal";
import { Kepala } from "./Bagian";
import DaftarInvoice from "./DaftarInvoice";
import LembarInvoice from "./LembarInvoice";
import { gayaTombol } from "./gaya";

// Ditampilkan selama belum ada pesanan, supaya bentuk invoicenya sudah terlihat
const contoh = (paket) => ({
  nomor: 1001,
  masuk: hariJakarta(),
  nama: "Nama pemesan",
  email: "pemesan@contoh.id",
  whatsapp: "",
  pasangan: "Naya & Raka",
  paket_nama: paket.nama,
  harga: paket.harga,
  harga_normal: paket.harga,
  promo_nama: "",
  masa_aktif_bulan: paket.masa_aktif_bulan,
  status: "menunggu_bayar",
  lunas_pada: null,
});

export default function Invoice({ pesanan, no, paket, caraBayar }) {
  const p = pesanan.find((x) => String(x.nomor) === no) ?? pesanan[0];
  return (
    <>
      <Kepala judul="Invoice">
        Dibuat otomatis untuk tiap pesanan. Pilih satu untuk melihat isinya.
      </Kepala>
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 xl:grid-cols-[1fr_1.35fr]">
        <div className="min-w-0">
          <DaftarInvoice pesanan={pesanan} dipilih={p?.nomor} />
        </div>
        <section id="lembar" className="min-w-0 scroll-mt-4">
          <div className="mb-4 flex min-h-12 flex-wrap items-center justify-between gap-x-5 gap-y-3">
            <h2 className="text-xl font-bold tracking-[-0.02em]">
              {p ? "Isi invoice" : "Contoh invoice"}
            </h2>
            {p && (
              <Link
                href={`/invoice/${p.nomor}`}
                target="_blank"
                className={gayaTombol("garis")}
              >
                Cetak atau simpan PDF
              </Link>
            )}
          </div>
          <div className="rounded bg-kabut px-4 py-8 [--meja:var(--color-kabut)] max-lg:rounded-2xl max-lg:px-0 max-lg:py-0 md:px-8 md:py-12">
            <LembarInvoice
              p={p ?? contoh(paket[0])}
              caraBayar={caraBayar}
              tandaKosong
            />
          </div>
        </section>
      </div>
    </>
  );
}
