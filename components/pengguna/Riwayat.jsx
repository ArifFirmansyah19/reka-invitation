import { FileText, History } from "lucide-react";
import Link from "next/link";
import { Ajakan, Kepala, Status } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import { rupiah } from "@/lib/paket";
import { totalTagihan } from "@/lib/tagihan";
import { TAMBAHAN } from "@/lib/tambahan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import GambarPesanan from "./GambarPesanan";
import { keadaanBayar } from "./langkah";

function Pesanan({ u, tema, alamatFoto }) {
  const keadaan = keadaanBayar(u);
  const lunas = Boolean(u.lunas_pada);
  // Setelah lunas yang dihitung hanya yang benar-benar dibayar, sama dengan
  // yang tertulis di invoice
  const tambahan = lunas ? u.tambahan_lunas : u.tambahan;
  const total = u.harga + totalTagihan(tambahan);
  const bisaBayar = ["belum", "ditolak"].includes(keadaan);
  return (
    <li className="flex gap-4 rounded-2xl bg-white p-3 lg:border lg:border-garis lg:p-4">
      <GambarPesanan
        u={u}
        tema={tema}
        alamatFoto={alamatFoto}
        className="w-22 self-start lg:w-28"
      />
      <div className="flex min-w-0 flex-1 flex-col py-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <p className="text-sm text-redup">
            No. {u.nomor}, {uraiTanggal(hariJakarta(u.dibuat_pada)).pendek}
          </p>
          <Status id={keadaan} />
        </div>
        <h2 className="mt-1.5 text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
          {u.pasangan}
        </h2>
        <p className="mt-0.5 text-redup">
          Tema {u.tema.nama}, paket {u.paket_nama}
          {Object.keys(tambahan ?? {}).length > 0 &&
            `, dengan ${Object.keys(tambahan)
              .map((id) => TAMBAHAN[id].nama)
              .join(", ")}`}
        </p>
        <p className="mt-2 text-xl font-extrabold tracking-[-0.03em] tabular-nums">
          {rupiah(total)}
        </p>
        {u.promo_nama && (
          <p className="text-sm font-semibold text-hijau-tua">
            Promo {u.promo_nama}, hemat {rupiah(u.harga_normal - u.harga)}
          </p>
        )}
        {lunas && (
          <p className="text-sm text-redup">
            Lunas {uraiTanggal(hariJakarta(u.lunas_pada)).pendek}
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          {bisaBayar && (
            <Link
              href={`/user/undangan/${u.id}/bayar`}
              className={gayaTombol("utama")}
            >
              {keadaan === "ditolak" ? "Kirim ulang bukti" : "Bayar"}
            </Link>
          )}
          {keadaan !== "batal" && (
            <Link
              href={`/invoice/${u.nomor}`}
              target="_blank"
              className={gayaTombol("garis")}
            >
              <FileText aria-hidden="true" size={18} />
              Invoice
            </Link>
          )}
          {u.keadaan === "dihapus" ? (
            <p className="self-center text-sm text-redup">
              Undangannya sudah dihapus.
            </p>
          ) : (
            <Link
              href={`/user/undangan/${u.id}`}
              className={gayaTombol("teks")}
            >
              Lihat undangan
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

// Semua pesanan pelanggan, yang terbaru di atas, lengkap dengan invoicenya
export default function Riwayat({ undangan, tema, alamatFoto }) {
  return (
    <>
      <Kepala judul="Riwayat pemesanan">
        {undangan.length > 0 &&
          "Buka Invoice untuk menyimpannya sebagai PDF atau mencetaknya."}
      </Kepala>
      {undangan.length ? (
        <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
          {undangan.map((u) => (
            <Pesanan
              key={u.id}
              u={u}
              tema={tema.find((t) => t.id === u.tema.id)}
              alamatFoto={alamatFoto}
            />
          ))}
        </ul>
      ) : (
        <Ajakan
          Ikon={History}
          judul="Belum ada pesanan"
          href="/user/tema"
          tombol="Lihat tema"
        >
          Pesanan dan invoicemu akan muncul di sini.
        </Ajakan>
      )}
    </>
  );
}
