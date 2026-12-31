import Link from "next/link";
import { Status, waktuAcara } from "@/components/admin/Bagian";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { bisaDihapus, pelangganBolehEdit, yakinHapus } from "@/lib/hakEdit";
import { uraiTanggal } from "@/lib/tanggal";
import { hapusUndanganSaya } from "./aksi";
import { langkah, statusSaya } from "./langkah";

export default function KartuSaya({ u }) {
  const berikut = langkah(u);
  const lunas = Boolean(u.lunas_pada);
  const hapus = bisaDihapus(u, {
    lunas,
    dicek: u.bayar === "menunggu",
    boleh: pelangganBolehEdit({ pesanan: u }),
  });
  return (
    <li className="grid grid-cols-[108px_1fr] gap-4 rounded-2xl bg-white p-3 sm:grid-cols-[150px_1fr] lg:border lg:border-garis">
      <Link
        href={`/user/undangan/${u.id}`}
        aria-label={`Atur undangan ${u.pasangan}`}
        className={`min-h-37 rounded-xl ${FOKUS}`}
        style={{ background: u.latar }}
      />
      <div className="flex min-w-0 flex-col items-start py-1">
        <Status id={statusSaya(u.keadaan, u.lunas_pada)} />
        <h3 className="mt-2 text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
          {u.pasangan}
        </h3>
        <p className="text-sm text-redup">
          {uraiTanggal(u.tanggal_acara).pendek},{" "}
          {waktuAcara(u.sisa).toLowerCase()}
        </p>
        <p className="mt-1.5 text-[15px]">
          {u.keadaan === "aktif" || u.keadaan === "habis"
            ? `Dibuka ${u.dibuka} kali, ${u.hadir} akan hadir`
            : berikut.ket}
        </p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3">
          <Link
            href={berikut.href}
            className={gayaTombol(berikut.penting ? "utama" : "garis")}
          >
            {berikut.tombol}
          </Link>
          {berikut.href !== `/user/undangan/${u.id}` && (
            <Link
              href={`/user/undangan/${u.id}`}
              className={gayaTombol("teks")}
            >
              Atur
            </Link>
          )}
          {hapus && (
            <TombolAksi
              aksi={hapusUndanganSaya}
              data={{ id: u.id }}
              gaya="teks"
              label={`Hapus undangan ${u.pasangan}`}
              yakin={yakinHapus(u.pasangan, lunas)}
            >
              Hapus
            </TombolAksi>
          )}
        </div>
      </div>
    </li>
  );
}
