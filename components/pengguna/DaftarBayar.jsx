import { ChevronRight, History } from "lucide-react";
import Link from "next/link";
import { Kepala } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { TAMBAHAN } from "@/lib/tambahan";
import DrafLokal from "./DrafLokal";
import GambarPesanan from "./GambarPesanan";
import { keadaanBayar } from "./langkah";

function Barang({ u, tema, alamatFoto }) {
  const ditolak = keadaanBayar(u) === "ditolak";
  return (
    <li className="flex gap-4 rounded-2xl bg-white p-3 lg:rounded lg:border lg:border-garis lg:p-4">
      <GambarPesanan
        u={u}
        tema={tema}
        alamatFoto={alamatFoto}
        className="w-24 self-start lg:w-28"
      />
      <div className="flex min-w-0 flex-1 flex-col items-start py-1">
        <h3 className="text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
          {u.pasangan}
        </h3>
        <p className="mt-0.5 text-redup">
          Tema {u.tema.nama}, paket {u.paket_nama}
        </p>
        {Object.keys(u.tambahan ?? {}).length > 0 && (
          <p className="text-redup">
            Dengan{" "}
            {Object.keys(u.tambahan)
              .map((id) => TAMBAHAN[id].nama)
              .join(", ")}
          </p>
        )}
        {ditolak && (
          <p className="mt-1 font-semibold text-ceri">
            Bukti bayarnya ditolak. Kirim lagi, ya.
          </p>
        )}
        <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-3">
          <p className="text-xl font-extrabold tracking-[-0.03em] tabular-nums">
            {rupiah(u.total)}
          </p>
          <Link
            href={`/user/undangan/${u.id}/bayar`}
            className={`max-sm:px-4! ${gayaTombol("utama")}`}
          >
            {ditolak ? "Kirim ulang bukti" : "Checkout"}
          </Link>
        </div>
      </div>
    </li>
  );
}

export default function DaftarBayar({ undangan, tema, alamatFoto }) {
  const belum = undangan.filter((u) =>
    ["belum", "ditolak"].includes(keadaanBayar(u)),
  );
  const cari = (u) => tema.find((t) => t.id === u.tema.id);
  return (
    <>
      <Kepala judul="Keranjang" />
      <DrafLokal tema={tema.filter((t) => t.siap)} />
      {belum.length === 0 && (
        <section className="rounded-2xl bg-white p-6 text-center lg:rounded lg:border lg:border-garis">
          <h2 className="text-xl font-bold tracking-[-0.02em]">
            Belum ada pesanan
          </h2>
          <p className="mt-1 mb-4 text-redup">
            Pilih tema dulu, nanti pesananmu muncul di sini.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/user/buat" className={gayaTombol("utama")}>
              Pilih tema
            </Link>
            <Link href="/user/cara-pesan" className={gayaTombol("garis")}>
              Lihat cara pesan
            </Link>
          </div>
        </section>
      )}
      <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
        {belum.map((u) => (
          <Barang key={u.id} u={u} tema={cari(u)} alamatFoto={alamatFoto} />
        ))}
      </ul>
      {undangan.length > 0 && (
        <Link
          href="/user/riwayat"
          className={`mt-4 flex items-center gap-4 rounded-2xl bg-white p-5 transition-colors hover:text-ceri lg:mt-8 lg:max-w-xl lg:border lg:border-garis ${FOKUS}`}
        >
          <History aria-hidden="true" size={24} className="shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-lg leading-snug font-bold">
              Riwayat pemesanan
            </span>
            <span className="block text-redup">
              Semua pesanan dan invoicenya
            </span>
          </span>
          <ChevronRight
            aria-hidden="true"
            size={20}
            className="shrink-0 text-redup"
          />
        </Link>
      )}
    </>
  );
}
