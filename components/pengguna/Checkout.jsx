"use client";

import {
  Aperture,
  Check,
  Images,
  Mail,
  MessageCircle,
  Mic,
  Plus,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import MiniStrip from "@/components/booth/MiniStrip";
import { FOKUS, TAUTAN_TEKS } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";
import { rupiah } from "@/lib/paket";
import { pasangTulisan } from "@/lib/susunan";
import { uraiTanggal } from "@/lib/tanggal";
import GambarPesanan from "./GambarPesanan";
import KodePromo from "./KodePromo";
import Tahap from "./Tahap";
import { lanjutBayar } from "./aksi";
import { jejak, kurangIsi } from "./langkah";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const KARTU =
  "rounded-2xl bg-white p-4 lg:rounded lg:border lg:border-garis lg:p-6";

const Kotak = ({ nyala }) => (
  <span
    aria-hidden="true"
    className={`grid size-6.5 shrink-0 place-items-center rounded-md border-[1.5px] transition-colors ${nyala ? "border-ceri bg-ceri text-white" : "border-tepi bg-white"}`}
  >
    {nyala && <Check size={17} strokeWidth={3.4} />}
  </span>
);

// Tambahan yang sudah dibayar atau buktinya sedang dicek tidak bisa diubah
const tertutup = (d, untuk) =>
  d[untuk]?.lunas_pada
    ? "Sudah dibayar"
    : d.terpisah.includes(untuk)
      ? "Pembayarannya sedang dicek"
      : "";

// Tambahan dengan satu harga untuk satu undangan
const SATUAN = [
  {
    id: "suara",
    nama: "RekaVoice",
    ket: "Ucapan suara dari tamu",
    Ikon: Mic,
  },
  {
    id: "galeri",
    nama: "GaleryManten",
    ket: "Foto dari HP semua tamu",
    Ikon: Images,
  },
];

// Satu baris tambahan. Yang belum dipasang diantar ke halamannya, karena di
// sana dipilih template dan tempat menyimpannya.
function Baris({ Ikon, nama, ket, harga, catatan, children }) {
  return (
    <li className="flex gap-3.5 border-b border-garis py-4 last:border-0 last:pb-0">
      <Ikon
        aria-hidden="true"
        size={24}
        className={`mt-0.5 shrink-0 ${harga === undefined ? "text-redup" : "text-ceri"}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg leading-tight font-bold">{nama}</h3>
          {harga !== undefined && (
            <p className="shrink-0 font-bold tabular-nums">
              {harga ? rupiah(harga) : "Gratis"}
            </p>
          )}
        </div>
        <p className={catatan ? "font-semibold" : "text-redup"}>
          {catatan || ket}
        </p>
        {children}
      </div>
    </li>
  );
}

function DaftarTambahan({
  d,
  dasar,
  booth,
  bingkai,
  pasangan,
  satuan,
  onUbah,
}) {
  const semua = [
    {
      id: "booth",
      nama: "RekaBooth",
      Ikon: Aperture,
      ket: "Photobooth di HP tamu",
      nyala: booth.nyala && booth.pilihan.length > 0,
      ketNyala: `${booth.pilihan.length} template`,
      harga: d.termasuk ? 0 : booth.pilihan.length * d.harga_booth,
      mulai: d.termasuk
        ? "Gratis di paketmu"
        : `${rupiah(d.harga_booth)} per template`,
    },
    ...SATUAN.map((x) => ({
      ...x,
      nyala: satuan[x.id],
      harga: d[`harga_${x.id}`],
      mulai: rupiah(d[`harga_${x.id}`]),
    })),
  ];
  return (
    <section className={KARTU}>
      <h2 className={JUDUL}>Tambahan</h2>
      <ul>
        {semua.map((x) => {
          const tutup = tertutup(d, x.id);
          const bisa = d.bisa || (x.id === "booth" && d.termasuk);
          if (tutup || !bisa)
            return (
              <Baris
                key={x.id}
                {...x}
                harga={undefined}
                catatan={tutup || "Segera hadir"}
              />
            );
          if (x.nyala)
            return (
              <Baris key={x.id} {...x} ket={x.ketNyala ?? x.ket}>
                {x.id === "booth" && (
                  <div
                    aria-hidden="true"
                    className="mt-2.5 flex gap-2 overflow-x-auto [scrollbar-width:none]"
                  >
                    {booth.pilihan.map((id) => {
                      const b = bingkai.find((y) => y.id === id);
                      return (
                        b && (
                          <span key={id} className="w-13 shrink-0">
                            <MiniStrip bingkai={b} pasangan={pasangan} pas />
                          </span>
                        )
                      );
                    })}
                  </div>
                )}
                <div className="mt-3 flex gap-2">
                  {x.id === "booth" && (
                    <Link
                      href={`${dasar}/booth`}
                      className={gayaTombol("teks")}
                    >
                      Ubah
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => onUbah(x.id, false)}
                    className={gayaTombol("teks")}
                  >
                    Lepas
                  </button>
                </div>
              </Baris>
            );
          return (
            <Baris
              key={x.id}
              {...x}
              harga={undefined}
              ket={`${x.ket}. ${x.mulai}`}
            >
              <div className="mt-2.5">
                {d[x.id] ? (
                  <button
                    type="button"
                    onClick={() => onUbah(x.id, true)}
                    className={gayaTombol("garis")}
                  >
                    Pasang lagi
                  </button>
                ) : (
                  <Link
                    href={`${dasar}/${x.id}?asal=checkout`}
                    className={gayaTombol("garis")}
                  >
                    <Plus aria-hidden="true" size={18} strokeWidth={2.6} />
                    Tambah
                  </Link>
                )}
              </div>
            </Baris>
          );
        })}
      </ul>
    </section>
  );
}

export default function Checkout({ u, d, tema, bingkai, alamatFoto }) {
  const { pesanan } = u;
  const dasar = `/user/undangan/${u.id}`;
  const tulisan = d.booth?.tulisan ?? {};
  const pasangan = {
    wanita: tulisan.wanita || u.wanita,
    pria: tulisan.pria || u.pria,
    tanggal: u.tanggal_acara,
  };
  const [pakaiBooth, setPakaiBooth] = useState(true);
  const booth = pakaiBooth ? (d.booth?.pilihan ?? []) : [];
  const [satuan, setSatuan] = useState(() =>
    Object.fromEntries(SATUAN.map(({ id }) => [id, Boolean(d[id])])),
  );
  const [ke, setKe] = useState(() =>
    d.invoice_ke.filter((x) => x === "wa" && d.whatsapp),
  );
  const boothTutup = tertutup(d, "booth");
  const hargaBooth =
    d.termasuk || boothTutup ? 0 : booth.length * d.harga_booth;
  const dipasang = SATUAN.filter(
    ({ id }) => d.bisa && satuan[id] && !tertutup(d, id),
  ).map(({ id, nama }) => [nama, d[`harga_${id}`]]);
  const total = dipasang.reduce(
    (jumlah, [, harga]) => jumlah + harga,
    pesanan.harga + (d.bisa ? hargaBooth : 0),
  );
  const hemat = pesanan.harga_normal - pesanan.harga;
  const kurang = kurangIsi(u).map(([nama]) => nama);
  const tekanKe = (id) =>
    setKe((lama) =>
      lama.includes(id) ? lama.filter((x) => x !== id) : [...lama, id],
    );
  const baris = [
    [`Undangan ${pesanan.paket_nama}`, pesanan.harga_normal],
    hemat > 0 && [
      pesanan.promo_nama ? `Promo ${pesanan.promo_nama}` : "Potongan",
      -hemat,
    ],
    d.bisa &&
      hargaBooth > 0 && [`RekaBooth, ${booth.length} template`, hargaBooth],
    d.termasuk && booth.length > 0 && ["RekaBooth, termasuk paket", 0],
    ...dipasang,
  ].filter(Boolean);
  const tombol = (
    <TombolAksi
      aksi={lanjutBayar}
      data={{
        id: u.id,
        booth: d.bisa || d.termasuk ? booth.join(",") : "",
        suara: d.bisa && satuan.suara ? "ya" : "",
        galeri: d.bisa && satuan.galeri ? "ya" : "",
        invoice: [...ke, ...(d.email ? ["email"] : [])].join(","),
      }}
      gaya="utama"
    >
      Lanjut bayar
    </TombolAksi>
  );

  return (
    <>
      <h1 className="mb-6 text-4xl font-bold tracking-[-0.03em] max-lg:sr-only">
        Checkout
      </h1>
      <Tahap
        {...jejak(u, "Checkout")}
        className="-mx-2 mb-5 max-w-2xl lg:mx-0 lg:mb-8"
      />
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[1fr_360px] lg:gap-8">
        <div className="grid min-w-0 grid-cols-1 gap-3 lg:gap-5">
          <section className={KARTU}>
            <h2 className="sr-only">Undangan yang dipesan</h2>
            <div className="flex gap-4">
              <GambarPesanan
                u={u}
                tema={tema}
                alamatFoto={alamatFoto}
                className="w-22 self-start lg:w-28"
              />
              <div className="flex min-w-0 flex-1 flex-col items-start">
                <p className={`${JUDUL} leading-tight wrap-anywhere`}>
                  {u.pasangan}
                </p>
                <p className="mt-1 text-redup">
                  Tema {u.tema.nama}, {uraiTanggal(u.tanggal_acara).pendek}
                </p>
                <p className="text-redup">
                  Paket {pesanan.paket_nama}, tayang {pesanan.masa_aktif_bulan}{" "}
                  bulan
                </p>
                <p className="mt-1.5 text-xl font-extrabold tracking-[-0.02em]">
                  <HargaCoret
                    normal={pesanan.harga_normal}
                    harga={pesanan.harga}
                  />
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex">
              <Link
                href={`/user/undangan/${u.id}`}
                className={gayaTombol("teks")}
              >
                Ubah isi
              </Link>
              <a href={`/pratinjau/${u.id}`} className={gayaTombol("teks")}>
                Ganti tema
              </a>
            </div>
            {kurang.length > 0 && pesanan.cara !== "admin" && (
              <p className="mt-3 text-sm text-redup">
                Belum diisi: {kurang.join(", ")}. Boleh dilengkapi setelah
                bayar.
              </p>
            )}
          </section>

          <DaftarTambahan
            d={d}
            dasar={dasar}
            booth={{ pilihan: d.booth?.pilihan ?? [], nyala: pakaiBooth }}
            bingkai={pasangTulisan(bingkai, tulisan)}
            pasangan={pasangan}
            satuan={satuan}
            onUbah={(id, nyala) =>
              id === "booth"
                ? setPakaiBooth(nyala)
                : setSatuan((lama) => ({ ...lama, [id]: nyala }))
            }
          />
          {d.bisa && (hargaBooth > 0 || dipasang.length > 0) && (
            <p className="px-1 text-sm text-redup">
              Google Drive cukup disambungkan sekali. Foto dan suara tamu
              tersimpan di sana.
            </p>
          )}

          <fieldset className={`min-w-0 ${KARTU}`}>
            <legend className="sr-only">Invoice</legend>
            <p aria-hidden="true" className={JUDUL}>
              Invoice
            </p>
            {d.email && (
              <p className="mt-2 flex items-start gap-2.5">
                <Mail
                  aria-hidden="true"
                  size={21}
                  className="mt-0.5 shrink-0"
                />
                <span className="min-w-0">
                  Otomatis dikirim ke{" "}
                  <strong className="wrap-anywhere">{d.email}</strong> setelah
                  pembayaranmu diterima.
                </span>
              </p>
            )}
            <div className="mt-3 grid gap-2">
              {[
                [
                  "wa",
                  MessageCircle,
                  "Kirim ke WhatsApp juga",
                  d.whatsapp && `+${d.whatsapp}`,
                ],
              ].map(([id, Ikon, nama, tujuan]) => (
                <label
                  key={id}
                  className={`flex min-h-14 items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-2 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-ceri lg:rounded ${ke.includes(id) ? "border-ceri bg-ceri-muda" : "border-garis"} ${tujuan ? "cursor-pointer" : "opacity-60"}`}
                >
                  <input
                    type="checkbox"
                    checked={ke.includes(id)}
                    disabled={!tujuan}
                    onChange={() => tekanKe(id)}
                    className="sr-only"
                  />
                  <Ikon aria-hidden="true" size={21} className="shrink-0" />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="block font-bold">{nama}</span>
                    <span className="block text-sm wrap-anywhere text-redup">
                      {tujuan || "Belum ada nomor"}
                    </span>
                  </span>
                  <Kotak nyala={ke.includes(id)} />
                </label>
              ))}
            </div>
            <p className="mt-3 text-sm text-redup">
              Salah nomor?{" "}
              <Link href="/user/akun" className={`${TAUTAN_TEKS} ${FOKUS}`}>
                Ubah di Akun saya
              </Link>
            </p>
          </fieldset>
        </div>

        <aside className={`lg:sticky lg:top-22 ${KARTU}`}>
          <h2 className={JUDUL}>Rincian biaya</h2>
          <ul className="mt-3 grid gap-2">
            <AnimatePresence initial={false}>
              {baris.map(([nama, harga]) => (
                <motion.li
                  key={nama.split(",")[0]}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className={`flex justify-between gap-4 ${harga < 0 ? "text-hijau-tua" : ""}`}
                >
                  <span>{nama}</span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {harga < 0
                      ? `-${rupiah(-harga)}`
                      : harga
                        ? rupiah(harga)
                        : "Gratis"}
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {!pesanan.khusus && (
            <KodePromo
              id={u.id}
              terpasang={pesanan.promo_nama && pesanan.kode_promo}
              hemat={hemat}
            />
          )}
          <p className="mt-3 flex justify-between gap-4 border-t border-garis pt-3 text-xl font-extrabold tracking-[-0.02em]">
            <span>Total</span>
            <span className="tabular-nums">{rupiah(total)}</span>
          </p>
          <div className="mt-5 max-lg:hidden [&_button]:w-full">{tombol}</div>
        </aside>
      </div>

      {/* Selalu menempel di atas menu, sejauh apa pun digulir */}
      <div className="fixed inset-x-0 bottom-[calc(4.6rem+env(safe-area-inset-bottom))] z-10 flex items-center justify-between gap-4 bg-kabut px-4 py-3 lg:hidden">
        <p role="status" className="leading-tight">
          <span className="block text-sm text-redup">Total</span>
          <span className="block text-xl font-extrabold tracking-[-0.03em] tabular-nums">
            {rupiah(total)}
          </span>
        </p>
        {tombol}
      </div>
    </>
  );
}
