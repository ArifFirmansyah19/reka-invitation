"use client";

import { Check, Images, Mail, MessageCircle, Mic, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Jendela, TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import MiniStrip from "@/components/booth/MiniStrip";
import PilihKelompok from "@/components/booth/PilihKelompok";
import { FOKUS, TAUTAN_TEKS } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";
import { rupiah } from "@/lib/paket";
import { uraiTanggal } from "@/lib/tanggal";
import GambarPesanan from "./GambarPesanan";
import KodePromo from "./KodePromo";
import Tahap from "./Tahap";
import { lanjutBayar } from "./aksi";
import { jejak, kurangIsi } from "./langkah";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const KARTU =
  "rounded-2xl bg-white p-4 lg:rounded lg:border lg:border-garis lg:p-6";
const MAKS = 10;
const SEKILAS = 6;

function Template({ b, nomor, pasangan, penuh, onTekan, className = "" }) {
  return (
    <button
      type="button"
      aria-pressed={nomor > 0}
      disabled={!nomor && penuh}
      onClick={() => onTekan(b.id)}
      className={`relative cursor-pointer rounded-xl p-1 text-center transition-colors active:scale-[0.97] disabled:opacity-45 ${FOKUS} ${nomor ? "bg-ceri text-white" : "bg-kabut"} ${className}`}
    >
      <MiniStrip bingkai={b} pasangan={pasangan} />
      <span
        className={`absolute top-2 right-2 grid size-7 place-items-center rounded-full ring-2 ring-white ${nomor ? "bg-ceri" : "bg-tinta"} text-white`}
      >
        {nomor ? (
          <Check aria-hidden="true" size={16} strokeWidth={3.2} />
        ) : (
          <Plus aria-hidden="true" size={16} strokeWidth={3} />
        )}
      </span>
      <span className="block truncate px-1 pt-1.5 pb-0.5 text-sm font-bold">
        {b.nama}
      </span>
    </button>
  );
}

function PilihBooth({ bingkai, pilih, pasangan, onTekan }) {
  const [semua, setSemua] = useState(false);
  const [kelompok, setKelompok] = useState("");
  // Urutannya tetap selama halaman dibuka, supaya tidak meloncat saat ditekan
  const [sekilas] = useState(() =>
    [...bingkai]
      .sort((a, b) => pilih.includes(b.id) - pilih.includes(a.id))
      .slice(0, Math.max(SEKILAS, pilih.length)),
  );
  const penuh = pilih.length >= MAKS;
  const satu = (b, className) => (
    <Template
      key={b.id}
      b={b}
      nomor={pilih.indexOf(b.id) + 1}
      pasangan={pasangan}
      penuh={penuh}
      onTekan={onTekan}
      className={className}
    />
  );
  return (
    <>
      <div className="-mx-4 mt-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-6 lg:px-0">
        {sekilas.map((b) => satu(b, "w-26 shrink-0 snap-start lg:w-auto"))}
      </div>
      {bingkai.length > sekilas.length && (
        <button
          type="button"
          onClick={() => setSemua(true)}
          className={`mt-3 max-sm:w-full ${gayaTombol("teks")}`}
        >
          Lihat semua {bingkai.length} template
        </button>
      )}
      {semua && (
        <Jendela judul="Template RekaBooth" onTutup={() => setSemua(false)}>
          <PilihKelompok
            semua={bingkai}
            dipilih={kelompok}
            denganSemua
            onPilih={setKelompok}
            className="-mx-5 mb-4 px-5 md:-mx-7 md:px-7"
          />
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {bingkai
              .filter((b) => !kelompok || b.kelompok === kelompok)
              .map((b) => satu(b))}
          </div>
          <div className="sticky bottom-0 -mx-5 mt-5 -mb-5 flex items-center justify-between gap-4 border-t border-garis bg-white px-5 py-3 md:-mx-7 md:-mb-7 md:px-7">
            <p role="status" className="font-semibold">
              {pilih.length} dipilih
            </p>
            <button
              type="button"
              onClick={() => setSemua(false)}
              className={gayaTombol("utama")}
            >
              Selesai
            </button>
          </div>
        </Jendela>
      )}
    </>
  );
}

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
    ket: "Tamu merekam ucapan suara.",
    Ikon: Mic,
  },
  {
    id: "galeri",
    nama: "GaleryManten",
    ket: "Tamu scan QR, lalu mengirim foto dari HP mereka.",
    Ikon: Images,
  },
];

function Tambahan({ nama, ket, Ikon, harga, bisa, tutup, nyala, onTekan }) {
  if (!bisa || tutup)
    return (
      <section className={`flex items-center gap-3.5 ${KARTU}`}>
        <Ikon aria-hidden="true" size={24} className="shrink-0 text-redup" />
        <div>
          <h2 className={JUDUL}>Tambah {nama}</h2>
          <p className="font-semibold">{tutup || "Segera hadir"}</p>
        </div>
      </section>
    );
  return (
    <section className={KARTU}>
      <label className="flex cursor-pointer items-center gap-3.5 rounded-lg outline-offset-4 has-focus-visible:outline-3 has-focus-visible:outline-ceri">
        <input
          type="checkbox"
          checked={nyala}
          onChange={onTekan}
          className="sr-only"
        />
        <Ikon aria-hidden="true" size={24} className="shrink-0 text-ceri" />
        <span className="min-w-0 flex-1">
          <span className={`block ${JUDUL}`}>Tambah {nama}</span>
          <span className="block text-redup">
            {ket} {rupiah(harga)}
          </span>
        </span>
        <Kotak nyala={nyala} />
      </label>
    </section>
  );
}

export default function Checkout({ u, d, tema, bingkai, alamatFoto }) {
  const { pesanan } = u;
  const pasangan = { wanita: u.wanita, pria: u.pria, tanggal: u.tanggal_acara };
  const [booth, setBooth] = useState(() =>
    (d.booth?.pilihan ?? []).filter((id) => bingkai.some((b) => b.id === id)),
  );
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
  const tekanBooth = (id) =>
    setBooth((lama) =>
      lama.includes(id)
        ? lama.filter((x) => x !== id)
        : lama.length < MAKS
          ? [...lama, id]
          : lama,
    );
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

          <section className={KARTU}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className={JUDUL}>Tambah RekaBooth</h2>
                <p className="mt-0.5 text-redup">
                  Photobooth di HP tiap tamu, fotonya masuk ke Google Drive
                  kamu.
                </p>
              </div>
              {d.bisa && !d.termasuk && !boothTutup && (
                <p className="shrink-0 text-right leading-tight font-bold">
                  {rupiah(d.harga_booth)}
                  <span className="block text-sm font-normal text-redup">
                    per template
                  </span>
                </p>
              )}
            </div>
            {boothTutup ? (
              <p className="mt-3 font-semibold text-hijau-tua">{boothTutup}</p>
            ) : d.bisa || d.termasuk ? (
              <>
                {d.termasuk && (
                  <p className="mt-2 font-semibold text-hijau-tua">
                    Gratis, sudah termasuk di paketmu.
                  </p>
                )}
                <p className="mt-2 text-sm text-redup">
                  Pilih template yang ada. Nama dan tulisannya bisa kamu ganti,
                  desainnya tidak bisa direvisi.
                </p>
                <PilihBooth
                  bingkai={bingkai}
                  pilih={booth}
                  pasangan={pasangan}
                  onTekan={tekanBooth}
                />
              </>
            ) : (
              <p className="mt-3 font-semibold">Segera hadir</p>
            )}
          </section>

          {SATUAN.map((t) => (
            <Tambahan
              key={t.id}
              {...t}
              harga={d[`harga_${t.id}`]}
              bisa={d.bisa}
              tutup={tertutup(d, t.id)}
              nyala={satuan[t.id]}
              onTekan={() =>
                setSatuan((lama) => ({ ...lama, [t.id]: !lama[t.id] }))
              }
            />
          ))}
          {d.bisa && (hargaBooth > 0 || dipasang.length > 0) && (
            <p className="px-1 text-sm text-redup">
              Setelah lunas, sambungkan Google Drive kamu sekali. Foto dan suara
              tamu tersimpan di sana.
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
          <h2 className={JUDUL}>Rincian</h2>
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
          <p className="mt-3 flex justify-between gap-4 border-t border-garis pt-3 text-xl font-extrabold tracking-[-0.02em]">
            <span>Total</span>
            <span className="tabular-nums">{rupiah(total)}</span>
          </p>
          {!pesanan.khusus && (
            <KodePromo
              id={u.id}
              terpasang={pesanan.promo_nama && pesanan.kode_promo}
            />
          )}
          <div className="mt-5 max-lg:hidden [&_button]:w-full">{tombol}</div>
        </aside>
      </div>

      <div className="sticky bottom-[calc(4.6rem+env(safe-area-inset-bottom))] z-10 -mx-4 mt-3 flex items-center justify-between gap-4 bg-kabut px-4 py-3 lg:hidden">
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
