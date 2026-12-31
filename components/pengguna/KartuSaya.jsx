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
import { SITUS_TAMU } from "@/lib/supabase";
import { sisaHari, uraiTanggal } from "@/lib/tanggal";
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
    <li className="flex flex-col overflow-hidden rounded-3xl bg-white lg:rounded-2xl lg:border lg:border-garis">
      {/* Fotonya selebar kartu, namanya di atasnya */}
      <div className="relative">
        <Link
          href={detail}
          className={`group relative block aspect-16/11 overflow-hidden rounded-3xl text-white sm:aspect-2/1 lg:rounded-2xl ${FOKUS}`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]"
            style={{ background: u.latar }}
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-tinta/85 via-tinta/25 via-55% to-transparent"
          />
          <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 lg:p-5">
            <span className="min-w-0 flex-1">
              <span className="block text-2xl leading-tight font-bold tracking-[-0.025em] wrap-anywhere">
                {u.pasangan}
              </span>
              <span className="mt-0.5 block text-white/90">
                {nyata.tanggal_acara
                  ? `${uraiTanggal(u.tanggal_acara).pendek}, ${waktuAcara(sisaHari(u.tanggal_acara)).toLowerCase()}`
                  : "Tanggalnya belum diisi"}
              </span>
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/20 backdrop-blur-sm">
              <ChevronRight aria-hidden="true" size={22} />
            </span>
          </span>
        </Link>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="overflow-hidden rounded-full [&>span]:rounded-full [&>span]:px-3">
            <Status
              id={statusSaya(u.keadaan, u.lunas_pada, {
                batal: u.status_pesanan === "batal",
                bukti: u.bayar,
              })}
            />
          </span>
          {hapus && (
            <div className="pointer-events-auto rounded-full bg-white">
              <TombolAksi
                aksi={hapusUndanganSaya}
                data={{ id: u.id }}
                gaya="ikon"
                label={`Hapus undangan ${u.pasangan}`}
                yakin={yakinHapus(u.pasangan, lunas)}
              >
                <Trash2 aria-hidden="true" size={19} />
              </TombolAksi>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 lg:p-5">
        {p && (
          <div className="mb-3">
            <div aria-hidden="true" className="flex gap-1.5">
              {Array.from({ length: p.dari }, (_, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${i + 1 < p.ke ? "bg-hijau" : i + 1 === p.ke ? "bg-ceri" : "bg-garis"}`}
                />
              ))}
            </div>
            <p className="mt-2 text-sm text-redup">
              Tahap {p.ke} dari {p.dari},{" "}
              <strong className="text-tinta">{p.di}</strong>
            </p>
          </div>
        )}
        <p className="text-pretty">
          {tayang
            ? `Dibuka ${u.dibuka} kali, ${u.hadir} akan hadir`
            : berikut.ket}
        </p>
        {u.keadaan === "aktif" && (
          <div className="mt-3">
            <LinkUndangan
              alamat={`${SITUS_TAMU}/u/${u.slug}`}
              pasangan={u.pasangan}
            />
          </div>
        )}
        <Link
          href={berikut.href}
          className={`mt-4 w-full ${gayaTombol(berikut.penting ? "utama" : "garis")}`}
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
        {punya.length > 0 && (
          <ul className="mt-3 grid auto-cols-fr grid-flow-col gap-2">
            {punya.map((id) => {
              const [nama, Ikon] = PUNYA[id];
              return (
                <li key={id}>
                  <Link
                    href={`${detail}/${id}`}
                    className={`flex flex-col items-center gap-1.5 rounded-xl bg-kabut px-1 py-3 text-[13px] leading-tight font-semibold transition-colors hover:bg-ceri-muda hover:text-ceri max-[359px]:text-xs ${FOKUS}`}
                  >
                    <Ikon aria-hidden="true" size={22} />
                    {nama}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </li>
  );
}
