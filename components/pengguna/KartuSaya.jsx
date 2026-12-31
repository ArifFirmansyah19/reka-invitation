import {
  Aperture,
  ArrowRight,
  ChevronRight,
  Hourglass,
  Images,
  Mic,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { Status } from "@/components/admin/Bagian";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { bisaDihapus, pelangganBolehEdit, yakinHapus } from "@/lib/hakEdit";
import { uraiTanggal } from "@/lib/tanggal";
import { hapusUndanganSaya } from "./aksi";
import { langkah, statusSaya } from "./langkah";

const PUNYA = {
  booth: ["RekaBooth", Aperture],
  galeri: ["GaleryManten", Images],
  suara: ["RekaVoice", Mic],
};

export default function KartuSaya({ u }) {
  const berikut = langkah(u);
  const detail = `/user/undangan/${u.id}`;
  const lunas = Boolean(u.lunas_pada);
  const punya = Object.keys(PUNYA).filter(
    (id) => u.tambahan_lunas?.[id] !== undefined,
  );
  const hapus = bisaDihapus(u, {
    lunas,
    dicek: u.bayar === "menunggu",
    boleh: pelangganBolehEdit({ pesanan: u }),
  });
  return (
    <li className="grid grid-cols-[108px_1fr] gap-4 rounded-2xl bg-white p-3 sm:grid-cols-[150px_1fr] lg:border lg:border-garis">
      <Link
        href={detail}
        aria-hidden="true"
        tabIndex={-1}
        className={`min-h-37 rounded-xl ${FOKUS}`}
        style={{ background: u.latar }}
      />
      <div className="flex min-w-0 flex-col items-start py-1">
        <div className="flex min-h-10 w-full items-center justify-between gap-2">
          <Status
            id={statusSaya(u.keadaan, u.lunas_pada, {
              batal: u.status_pesanan === "batal",
              bukti: u.bayar,
            })}
          />
          {hapus && (
            <TombolAksi
              aksi={hapusUndanganSaya}
              data={{ id: u.id }}
              gaya="ikon"
              label={`Hapus undangan ${u.pasangan}`}
              yakin={yakinHapus(u.pasangan, lunas)}
            >
              <Trash2 aria-hidden="true" size={20} />
            </TombolAksi>
          )}
        </div>
        <h3 className="mt-1 text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
          <Link
            href={detail}
            className={`transition-colors hover:text-ceri ${FOKUS}`}
          >
            {u.pasangan}
            <ChevronRight
              aria-hidden="true"
              size={20}
              className="ml-0.5 inline-block align-[-0.15em] text-redup"
            />
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-redup">
          {uraiTanggal(u.tanggal_acara).pendek}
        </p>
        <p className="mt-1.5 mb-3 text-[15px]">
          {u.keadaan === "aktif" || u.keadaan === "habis"
            ? `Dibuka ${u.dibuka} kali, ${u.hadir} akan hadir`
            : berikut.ket}
        </p>
        {punya.length > 0 && (
          <div className="mb-3 flex gap-2">
            {punya.map((id) => {
              const [nama, Ikon] = PUNYA[id];
              return (
                <Link
                  key={id}
                  href={`${detail}/${id}`}
                  aria-label={`${nama} ${u.pasangan}`}
                  title={nama}
                  className={`grid size-11 place-items-center rounded-xl bg-kabut transition-colors hover:bg-ceri-muda hover:text-ceri ${FOKUS}`}
                >
                  <Ikon aria-hidden="true" size={21} />
                </Link>
              );
            })}
          </div>
        )}
        <Link
          href={berikut.href}
          className={`mt-auto max-sm:w-full max-sm:px-3! ${gayaTombol(berikut.penting ? "utama" : "garis")}`}
        >
          {berikut.ditinjau && (
            <Hourglass
              aria-hidden="true"
              size={19}
              className="text-kuning-tua motion-safe:animate-pasir"
            />
          )}
          {berikut.tombol}
          {!berikut.ditinjau && <ArrowRight aria-hidden="true" size={19} />}
        </Link>
      </div>
    </li>
  );
}
