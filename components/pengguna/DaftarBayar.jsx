import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Kepala, Status } from "@/components/admin/Bagian";
import { DAFTAR, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { TAMBAHAN } from "@/lib/tambahan";
import DrafLokal from "./DrafLokal";
import GambarPesanan from "./GambarPesanan";

const JUDUL = "mb-3 text-xl font-bold tracking-[-0.02em]";
const keadaan = (u) =>
  u.status_pesanan === "batal"
    ? "batal"
    : u.lunas_pada
      ? "lunas"
      : u.bayar === "menunggu"
        ? "dicek"
        : u.bayar === "ditolak"
          ? "ditolak"
          : "belum";

function Barang({ u, tema, alamatFoto }) {
  const ditolak = keadaan(u) === "ditolak";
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
    ["belum", "ditolak"].includes(keadaan(u)),
  );
  const riwayat = undangan.filter((u) => !belum.includes(u));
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
      {riwayat.length > 0 && (
        <section className="mt-8 lg:mt-12">
          <h2 className={JUDUL}>Riwayat</h2>
          <ul className={DAFTAR}>
            {riwayat.map((u) => (
              <li key={u.id} className="border-b border-garis">
                <Link
                  href={`/user/undangan/${u.id}/bayar`}
                  className={`flex items-center gap-4 py-4 hover:text-ceri ${FOKUS}`}
                >
                  <span className="min-w-0">
                    <span className="block text-lg leading-snug font-bold wrap-anywhere">
                      {u.pasangan}
                    </span>
                    <span className="block text-redup">
                      Pesanan no. {u.nomor}, paket {u.paket_nama}
                    </span>
                  </span>
                  <span className="ml-auto shrink-0">
                    <Status id={keadaan(u)} />
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    size={20}
                    className="shrink-0 text-redup"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
