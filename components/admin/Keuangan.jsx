import Link from "next/link";
import { FOKUS } from "@/components/landing/gaya";
import { pemasukanHarian, uangMasuk } from "@/lib/admin";
import { rupiah } from "@/lib/paket";
import { totalPesanan } from "@/lib/tagihan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Angka, Kepala, Kosong } from "./Bagian";
import GrafikHarian from "./GrafikHarian";
import { DAFTAR } from "./gaya";

const total = (daftar) => daftar.reduce((n, p) => n + p.harga, 0);

export default function Keuangan({ pesanan }) {
  const lunas = uangMasuk(pesanan).sort((a, b) =>
    b.lunas_pada.localeCompare(a.lunas_pada),
  );
  const bulanIni = hariJakarta().slice(0, 7);
  const masukBulanIni = lunas.filter(
    (p) => hariJakarta(p.lunas_pada).slice(0, 7) === bulanIni,
  );
  const tertunda = pesanan.filter((p) => !p.lunas_pada && p.status !== "batal");
  const paket = [...new Set(lunas.map((p) => p.paket_nama))];
  return (
    <>
      <Kepala judul="Keuangan">
        Dihitung dari pesanan yang ditandai sudah bayar, sebelum dipotong biaya
        lain.
      </Kepala>
      <dl className="mb-10 grid gap-x-8 gap-y-5 sm:grid-cols-3">
        <Angka nama="masuk bulan ini">{rupiah(total(masukBulanIni))}</Angka>
        <Angka nama="masuk seluruhnya">{rupiah(total(lunas))}</Angka>
        <Angka nama={`belum dibayar, ${tertunda.length} pesanan`}>
          {rupiah(tertunda.reduce((n, p) => n + totalPesanan(p), 0))}
        </Angka>
      </dl>
      <GrafikHarian data={pemasukanHarian(pesanan)} satuan="rupiah" />

      <div className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
        <section>
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            Yang terjual
          </h2>
          {paket.length === 0 && <Kosong>Belum ada yang terjual.</Kosong>}
          <dl className={`${DAFTAR} empty:hidden`}>
            {paket.map((nama) => {
              const isi = lunas.filter((p) => p.paket_nama === nama);
              return (
                <div
                  key={nama}
                  className="grid grid-cols-[1fr_auto] border-b border-garis py-3"
                >
                  <dt>
                    <span className="block font-bold">{nama}</span>
                    <span className="text-sm text-redup">
                      {isi.length} terjual
                    </span>
                  </dt>
                  <dd className="font-semibold">{rupiah(total(isi))}</dd>
                </div>
              );
            })}
          </dl>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            Pembayaran masuk
          </h2>
          {lunas.length === 0 && <Kosong>Belum ada pembayaran.</Kosong>}
          <ul className={`${DAFTAR} empty:hidden`}>
            {lunas.map((p) => (
              <li key={p.id} className="border-b border-garis">
                <Link
                  href={`/admin/pesanan/${p.nomor}`}
                  className={`grid grid-cols-[1fr_auto] py-3 hover:text-ceri ${FOKUS}`}
                >
                  <span>
                    <span className="block font-bold">{p.pasangan}</span>
                    <span className="text-sm text-redup">
                      {uraiTanggal(hariJakarta(p.lunas_pada)).pendek}
                      {`, ${p.paket_nama}`}
                      {p.metode_bayar && `, ${p.metode_bayar}`}
                    </span>
                  </span>
                  <span className="font-semibold">{rupiah(p.harga)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
