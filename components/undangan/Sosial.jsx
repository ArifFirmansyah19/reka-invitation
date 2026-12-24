"use client";

import { Check, Copy, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { useSalin, useUcapan } from "./Bagian";
import { potongan } from "./Penuh";

// Bahan bersama tema "Zaman now": Playlist Kita, Lagi Ramai, Satu Unggahan.
// Warnanya diatur lewat nada, berisi kelas Tailwind:
//   tombol, garis, isian, redup, sorot, pilih, balon, fokus

export const akunPasangan = (a, b) =>
  `${a}.${b}`.toLowerCase().replace(/[^a-z0-9.]/g, "") || "kamiberdua";

// Ukuran huruf nama supaya nama panjang tetap muat
export const ukuranNama = (teks, maks, ruang) =>
  `min(${maks}px, ${(ruang / Math.max(teks.length, 4)).toFixed(1)}vw)`;

// Nama berdua dalam satu baris. Kalau panjang, dipecah jadi dua baris supaya
// hurufnya tetap besar.
export function NamaBerdua({ data, maks }) {
  const { wanita, pria } = data;
  const satu = `${wanita.panggilan} & ${pria.panggilan}`;
  if (satu.length <= 17)
    return (
      <span style={{ fontSize: ukuranNama(satu, maks, 162) }}>{satu}</span>
    );
  const bawah = `& ${pria.panggilan}`;
  const panjang =
    wanita.panggilan.length > bawah.length ? wanita.panggilan : bawah;
  return (
    <span
      className="block"
      style={{ fontSize: ukuranNama(panjang, maks, 150) }}
    >
      {wanita.panggilan}
      <br />
      {bawah}
    </span>
  );
}

const POTONGAN = [
  [50, 0, 108],
  [50, 34, 124],
  [50, 70, 132],
  [50, 14, 142],
  [50, 100, 116],
];

// Mengambil foto ke-i. Kalau fotonya kurang, dipakai potongan lain dari foto
// utama supaya tiap bagian tetap terlihat berbeda.
export function pengambilFoto(tema) {
  const lain = tema.galeri ?? [];
  return (i) => lain[i] ?? potongan(tema.foto, ...POTONGAN[i % 5]);
}

export const semuaFoto = (tema) => [tema.foto, ...(tema.galeri ?? [])];

export const ke = (id) =>
  document.getElementById(id)?.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });

export const TOMBOL =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5.5 font-bold transition-transform active:scale-97";

const SEKALI = 5;

// Kehadiran dan ucapan, tampil seperti kolom komentar. Yang terbaru di atas,
// tepat di bawah formulirnya.
export function KolomUcapan({ data, slug, nada }) {
  const { daftar, status, mengirim, kirim } = useUcapan(data, slug);
  const [halaman, setHalaman] = useState(0);
  const atas = useRef(null);
  const isi = daftar
    .map((u, i) => ({ ...u, kunci: daftar.length - i }))
    .filter((u) => u.pesan);
  const mulai = halaman * SEKALI;
  const tampil = isi.slice(mulai, mulai + SEKALI);
  const sisa = isi.length - mulai - tampil.length;
  const fokus = nada.fokus ?? FOKUS_TERANG;
  const pindah = (n) => {
    setHalaman(n);
    atas.current.focus({ preventScroll: true });
    ke("daftar-ucapan");
  };
  const KECIL = `min-h-11 cursor-pointer rounded-full border px-4 text-[15px] font-semibold ${nada.garis} ${nada.sorot} ${fokus}`;
  return (
    <>
      <form
        onSubmit={(e) => {
          setHalaman(0);
          return kirim(e);
        }}
        className="flex flex-col gap-3"
      >
        <label>
          <span className="sr-only">Nama</span>
          <input
            name="nama"
            required
            maxLength={40}
            autoComplete="name"
            placeholder="Nama kamu"
            className={`min-h-12 w-full rounded-xl border px-4 ${nada.isian} ${fokus}`}
          />
        </label>
        <fieldset>
          <legend className="sr-only">Kehadiran</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ["ya", "Hadir"],
              ["tidak", "Belum bisa"],
            ].map(([nilai, label]) => (
              <label
                key={nilai}
                className={`relative flex min-h-12 cursor-pointer items-center justify-center rounded-xl border font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 ${nada.garis} ${nada.pilih}`}
              >
                <input
                  type="radio"
                  name="hadir"
                  value={nilai}
                  defaultChecked={nilai === "ya"}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex items-end gap-2.5">
          <label className="flex-1">
            <span className="sr-only">Ucapan dan doa</span>
            <textarea
              name="pesan"
              rows={2}
              maxLength={300}
              placeholder="Tulis ucapan dan doa"
              className={`block w-full resize-none rounded-xl border px-4 py-3 ${nada.isian} ${fokus}`}
            />
          </label>
          <button
            type="submit"
            disabled={mengirim}
            aria-label={mengirim ? "Mengirim" : "Kirim ucapan"}
            className={`grid size-13 shrink-0 cursor-pointer place-items-center rounded-full transition-transform active:scale-95 disabled:opacity-60 ${nada.tombol} ${fokus}`}
          >
            <Send aria-hidden="true" size={21} />
          </button>
        </div>
        <p aria-live="polite" className="font-semibold empty:hidden">
          {status}
        </p>
        {!slug && (
          <p className={`text-[15px] ${nada.redup}`}>
            Ini demo, jadi jawabanmu tidak disimpan.
          </p>
        )}
      </form>
      {isi.length > 0 && (
        <div
          id="daftar-ucapan"
          ref={atas}
          tabIndex={-1}
          className="mt-7 scroll-mt-6 outline-none"
        >
          <ul className="flex flex-col gap-4.5">
            {tampil.map((u) => (
              <motion.li
                key={u.kunci}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="flex gap-3"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-10 shrink-0 place-items-center rounded-full font-bold ${nada.balon}`}
                >
                  {u.nama.trim().charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 leading-snug wrap-anywhere">
                  <p className="font-bold">{u.nama}</p>
                  <p className="mt-0.5">{u.pesan}</p>
                </div>
              </motion.li>
            ))}
          </ul>
          {(halaman > 0 || sisa > 0) && (
            <div className="mt-6 flex flex-wrap gap-2 whitespace-nowrap">
              {sisa > 0 && (
                <button
                  type="button"
                  onClick={() => pindah(halaman + 1)}
                  className={KECIL}
                >
                  {halaman > 0 ? "Selengkapnya" : "Baca selengkapnya"} ({sisa})
                </button>
              )}
              {halaman > 0 && (
                <button
                  type="button"
                  onClick={() => pindah(0)}
                  className={KECIL}
                >
                  Sembunyikan
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

const berjarak = (nomor) =>
  /^\d+$/.test(nomor) ? nomor.replace(/\d{4}(?=\d)/g, "$& ") : nomor;

export function DaftarHadiah({ data, nada }) {
  const { status, salin } = useSalin();
  const [disalin, setDisalin] = useState(-1);
  const fokus = nada.fokus ?? FOKUS_TERANG;
  return (
    <>
      <p className="max-w-[34ch]">
        Doa restumu sudah cukup. Kalau ingin mengirim hadiah, bisa lewat sini.
      </p>
      <ul className={`mt-6 border-b ${nada.garis}`}>
        {data.amplop.map((a, i) => (
          <li key={i} className={`border-t py-4.5 ${nada.garis}`}>
            {a.gambar ? (
              <>
                <p className="font-bold">{a.bank || "QRIS"}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.gambar}
                  alt={`Kode ${a.bank || "QRIS"} ${a.nama}`}
                  className="mt-3 w-full max-w-64 rounded-xl bg-white p-3"
                />
                {a.nama && <p className="mt-2">{a.nama}</p>}
                <a
                  href={`${a.gambar}?download=qris.jpg`}
                  className={`mt-3 ${TOMBOL} ${nada.tombol} ${fokus}`}
                >
                  Simpan gambarnya
                </a>
              </>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 leading-snug">
                  <p className={`text-[15px] font-semibold ${nada.redup}`}>
                    {a.bank}
                  </p>
                  <p className="text-xl font-extrabold tracking-[-0.01em] tabular-nums wrap-anywhere">
                    {berjarak(a.nomor)}
                  </p>
                  {a.nama && <p>{a.nama}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    salin(a);
                    setDisalin(i);
                  }}
                  aria-label={`Salin nomor ${a.bank}`}
                  className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full ${nada.tombol} ${fokus}`}
                >
                  {disalin === i ? (
                    <Check aria-hidden="true" size={20} />
                  ) : (
                    <Copy aria-hidden="true" size={20} />
                  )}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-3 font-semibold empty:hidden">
        {status}
      </p>
    </>
  );
}

// Bagian tambahan yang hanya tampil kalau diisi pasangannya. Tiap tema
// memasangnya di wadahnya sendiri.
export function bagianTambahan({ data, booth, nada }) {
  const { catatan, warna = [] } = data.busana ?? {};
  const fokus = nada.fokus ?? FOKUS_TERANG;
  const tombol = `mt-5 ${TOMBOL} ${nada.tombol} ${fokus}`;
  return [
    data.turut?.length > 0 && {
      id: "turut",
      judul: "Turut mengundang",
      isi: (
        <ul className="flex flex-col gap-1.5 text-lg">
          {data.turut.map((nama, i) => (
            <li key={i}>{nama}</li>
          ))}
        </ul>
      ),
    },
    (catatan || warna.length > 0) && {
      id: "busana",
      judul: "Warna busana",
      warna,
      isi: catatan && <p className="max-w-[34ch]">{catatan}</p>,
    },
    booth && {
      id: "booth",
      judul: "Foto bareng, yuk",
      isi: (
        <>
          <p className="max-w-[34ch]">
            Bergaya di RekaBooth dari HP kamu. Fotonya langsung sampai ke kami.
          </p>
          <a href={booth} className={tombol}>
            Buka RekaBooth
          </a>
        </>
      ),
    },
    data.siaran && {
      id: "siaran",
      judul: "Belum bisa datang?",
      isi: (
        <>
          <p className="max-w-[34ch]">
            Ikuti acaranya dari rumah lewat siaran langsung.
          </p>
          <a
            href={data.siaran}
            target="_blank"
            rel="noopener noreferrer"
            className={tombol}
          >
            Buka siaran
          </a>
        </>
      ),
    },
  ].filter(Boolean);
}

const HATI =
  "M12 20C5 15.5 3 12 3 8.7 3 6 5 4 7.5 4 9.4 4 11 5 12 6.7 13 5 14.6 4 16.5 4 19 4 21 6 21 8.7c0 3.3-2 6.8-9 11.3z";
export const Hati = ({ className, isi = true }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className={className}
    fill={isi ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinejoin="round"
  >
    <path d={HATI} />
  </svg>
);

// Hati beterbangan saat fotonya diketuk dua kali atau tombol hatinya ditekan
export function useHati() {
  const [suka, setSuka] = useState(false);
  const [letusan, setLetusan] = useState([]);
  const terbang = (x, y) => {
    const id = Date.now() + Math.random();
    setSuka(true);
    setLetusan((l) => [...l.slice(-4), { id, x, y }]);
  };
  const ketuk = (e) => {
    if (e.target instanceof Element && e.target.closest("a,button")) return;
    const k = e.currentTarget.getBoundingClientRect();
    terbang(e.clientX - k.left, e.clientY - k.top);
  };
  const tekan = (x, y) => (suka ? setSuka(false) : terbang(x, y));
  return { suka, letusan, ketuk, tekan };
}

export const Letusan = ({ daftar, warna }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-10 overflow-clip"
    style={{ color: warna }}
  >
    <AnimatePresence>
      {daftar.map(({ id, x, y }) =>
        [0, 1, 2, 3, 4].map((i) => (
          <motion.span
            key={`${id}-${i}`}
            className="absolute"
            style={{ left: x - 26, top: y - 26 }}
            initial={{ scale: 0, opacity: 1, x: 0, y: 0 }}
            animate={{
              scale: i ? 0.5 : [0, 1.7, 1.4],
              opacity: 0,
              x: [0, -46, 38, -18, 60][i],
              y: [-60, -150, -190, -230, -120][i],
              rotate: [-8, -24, 18, 10, 30][i],
            }}
            transition={{
              duration: 1.1 + i * 0.12,
              ease: "easeOut",
              opacity: { delay: 0.45, duration: 0.65 },
            }}
          >
            <Hati className="size-13" />
          </motion.span>
        )),
      )}
    </AnimatePresence>
  </div>
);
