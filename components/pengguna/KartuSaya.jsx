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
import { Status, waktuAcara } from "@/components/admin/Bagian";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { bisaDihapus, pelangganBolehEdit, yakinHapus } from "@/lib/hakEdit";
import { tanpaPengganti } from "@/lib/kosong";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";
import { sisaHari, uraiTanggal } from "@/lib/tanggal";
import GambarPesanan from "./GambarPesanan";
import LinkUndangan from "./LinkUndangan";
import { hapusUndanganSaya } from "./aksi";
import { langkah, posisi, statusSaya } from "./langkah";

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
  const p = posisi(u);
  const tayang = ["aktif", "habis"].includes(u.keadaan);
  const nyata = tanpaPengganti(u);
  return (
    <li className="@container min-w-0 rounded-2xl bg-white p-3 lg:border lg:border-garis lg:p-4">
      <div className="grid grid-cols-[104px_1fr] gap-x-4 gap-y-3.5 @md:grid-cols-[136px_1fr] @md:gap-x-5">
        {/* Sampul aslinya, persis seperti yang dibuka tamu */}
        <Link
          href={detail}
          aria-hidden="true"
          tabIndex={-1}
          className={`self-start overflow-hidden rounded-xl @md:row-span-2 ${FOKUS}`}
        >
          <GambarPesanan
            u={u}
            tema={u.sampul}
            alamatFoto={alamatBerkas("undangan", "")}
          />
        </Link>
        <div className="min-w-0">
          <div className="flex min-h-9 items-center justify-between gap-2">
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
                <Trash2 aria-hidden="true" size={19} />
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
            {nyata.tanggal_acara
              ? `${uraiTanggal(u.tanggal_acara).pendek}, ${waktuAcara(sisaHari(u.tanggal_acara)).toLowerCase()}`
              : "Tanggalnya belum diisi"}
          </p>
          {p && (
            <div className="mt-3 max-w-72">
              <div aria-hidden="true" className="flex gap-1">
                {Array.from({ length: p.dari }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-full ${i + 1 < p.ke ? "bg-hijau" : i + 1 === p.ke ? "bg-ceri" : "bg-garis"}`}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-sm text-redup">
                Tahap {p.ke} dari {p.dari},{" "}
                <strong className="text-tinta">{p.di}</strong>
              </p>
            </div>
          )}
          <p className="mt-1.5 text-[15px] leading-snug text-pretty">
            {tayang
              ? `Dibuka ${u.dibuka} kali, ${u.hadir} akan hadir`
              : berikut.ket}
          </p>
          {punya.length > 0 && (
            <ul className="mt-2.5 flex gap-2">
              {punya.map((id) => {
                const [nama, Ikon] = PUNYA[id];
                return (
                  <li key={id}>
                    <Link
                      href={`${detail}/${id}`}
                      aria-label={`${nama} ${u.pasangan}`}
                      title={nama}
                      className={`grid size-10 place-items-center rounded-lg bg-kabut transition-colors hover:bg-ceri-muda hover:text-ceri ${FOKUS}`}
                    >
                      <Ikon aria-hidden="true" size={19} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="col-span-2 grid content-end gap-2.5 @md:col-span-1 @md:col-start-2">
          {u.keadaan === "aktif" && (
            <LinkUndangan
              ringkas
              alamat={`${SITUS_TAMU}/u/${u.slug}`}
              pasangan={u.pasangan}
            />
          )}
          <Link
            href={berikut.href}
            className={`w-full ${gayaTombol(berikut.penting ? "utama" : "garis")}`}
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
      </div>
    </li>
  );
}
