"use client";

import { Camera, Check, House, Images, RotateCw } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AjakanPasang, { TombolKembali } from "@/components/booth/AjakanPasang";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { Lambang } from "@/components/landing/Logo";
import { kirimFotoTamu, siapkanFotoTamu } from "@/lib/fotoTamu";
import { uraiTanggal } from "@/lib/tanggal";

const SEKALI = 30;
const BARENG = 2;
const KUNCI = "reka-nama-tamu";

const ingatNama = () => {
  try {
    return localStorage.getItem(KUNCI) ?? "";
  } catch {
    return "";
  }
};

function Foto({ f, onUlang }) {
  return (
    <motion.li
      initial={{ opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.3, 0.7, 0.2, 1] }}
      className="relative aspect-square overflow-hidden rounded-xl bg-hijau-lembut"
    >
      {f.kecil && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={f.kecil}
          alt=""
          className={`size-full object-cover transition-opacity duration-500 ${f.tahap === "ok" ? "" : "opacity-45"}`}
        />
      )}
      {f.tahap === "ok" ? (
        <span className="absolute right-1.5 bottom-1.5 grid size-7 place-items-center rounded-full bg-hijau text-white ring-2 ring-white">
          <Check aria-label="Terkirim" size={16} strokeWidth={3.2} />
        </span>
      ) : f.tahap === "gagal" ? (
        <button
          type="button"
          onClick={onUlang}
          className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1 bg-hijau-gelap/75 p-2 text-sm text-white leading-tight font-bold outline-offset-[-4px] focus-visible:outline-3 focus-visible:outline-white"
        >
          <RotateCw aria-hidden="true" size={22} />
          Coba lagi
        </button>
      ) : (
        <span
          aria-label="Mengirim"
          className="absolute inset-0 m-auto size-8 animate-spin rounded-full border-3 border-hijau-gelap/20 border-t-hijau-gelap"
        />
      )}
    </motion.li>
  );
}

// Dibuka tamu dengan memindai kode QR di tempat acara. Tanpa akun dan tanpa
// aplikasi. sampul: { url, y } foto pasangannya, boleh kosong. demo: fotonya
// tidak dikirim ke mana pun.
export default function GaleriTamu({
  kode,
  wanita,
  pria,
  tanggal,
  sampul,
  alamat,
  demo = false,
  kembali,
  terpasang,
}) {
  const [foto, setFoto] = useState([]);
  const [galat, setGalat] = useState("");
  const nama = useRef(null);
  const antre = useRef([]);
  const jalan = useRef(0);
  const lancar = useRef(false);
  const url = useRef([]);
  const pasangan = `${wanita} & ${pria}`;

  useEffect(() => {
    if (nama.current && !nama.current.value) nama.current.value = ingatNama();
    const daftar = url.current;
    return () => daftar.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const beres = foto.filter((f) => f.tahap === "ok").length;
  const gagal = foto.filter((f) => f.tahap === "gagal").length;
  const sibuk = foto.length > beres + gagal;

  // Mengingatkan kalau halamannya ditutup sebelum semuanya terkirim
  useEffect(() => {
    if (!sibuk) return;
    const jaga = (e) => e.preventDefault();
    window.addEventListener("beforeunload", jaga);
    return () => window.removeEventListener("beforeunload", jaga);
  }, [sibuk]);

  const ubah = (id, isi) =>
    setFoto((lama) => lama.map((f) => (f.id === id ? { ...f, ...isi } : f)));

  const proses = async () => {
    // Foto pertama sendirian, karena bisa jadi foldernya baru dibuat
    if (jalan.current >= (lancar.current ? BARENG : 1)) return;
    const f = antre.current.shift();
    if (!f) return;
    jalan.current++;
    try {
      if (!f.isi) {
        const { isi, kecil } = await siapkanFotoTamu(f.berkas);
        url.current.push(kecil);
        Object.assign(f, { isi, berkas: null });
        ubah(f.id, { kecil });
      }
      if (demo) await new Promise((r) => setTimeout(r, 900));
      else await kirimFotoTamu({ alamat, kode, nama: f.nama, isi: f.isi });
      f.isi = null;
      lancar.current = true;
      ubah(f.id, { tahap: "ok" });
    } catch (e) {
      setGalat(e.message);
      ubah(f.id, { tahap: "gagal", simpan: f });
    }
    jalan.current--;
    jalankan();
  };

  function jalankan() {
    for (let i = 0; i < BARENG; i++) proses();
  }

  const masukkan = (daftar) => {
    antre.current.push(...daftar);
    jalankan();
  };

  const pilih = (e) => {
    const berkas = [...e.target.files];
    e.target.value = "";
    if (!berkas.length) return;
    const pengirim = nama.current.value.trim().slice(0, 40);
    try {
      localStorage.setItem(KUNCI, pengirim);
    } catch {
      // Cukup tidak diingat
    }
    setGalat(
      berkas.length > SEKALI
        ? `Sekali kirim paling banyak ${SEKALI} foto. Sisanya kirim lagi setelah ini.`
        : "",
    );
    const baru = berkas.slice(0, SEKALI).map((b) => ({
      id: crypto.randomUUID(),
      berkas: b,
      nama: pengirim || "Tamu",
    }));
    setFoto((lama) => [
      ...baru.map(({ id }) => ({ id, tahap: "kirim" })),
      ...lama,
    ]);
    masukkan(baru);
  };

  const ulang = (f) => {
    setGalat("");
    ubah(f.id, { tahap: "kirim" });
    masukkan([f.simpan]);
  };

  const TOMBOL =
    "relative flex min-h-34 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl p-4 text-center text-lg leading-tight font-bold transition-transform active:scale-[0.97] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ceri";
  return (
    <main className="flex min-h-dvh flex-col bg-hijau-muda">
      <div
        className={`relative mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] ${sampul ? "" : "pt-[calc(1.75rem+env(safe-area-inset-top))]"} lg:pt-10`}
      >
        {kembali && (
          <TombolKembali
            href={kembali}
            className="absolute top-4 z-10 self-start bg-white! hover:bg-tinta! lg:static lg:mb-4"
          />
        )}
        {demo && !kembali && (
          <Link
            href="/#galeri"
            className={`self-start ${sampul ? "absolute top-4 z-10 bg-white! hover:bg-tinta! lg:static lg:mb-4" : "mb-6"} ${TAUTAN} ${FOKUS}`}
          >
            <House aria-hidden="true" size={18} />
            Home
          </Link>
        )}
        {sampul && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={sampul.url}
            alt=""
            className="-mx-5 mb-6 h-[31dvh] w-[calc(100%+2.5rem)] max-w-none rounded-b-3xl object-cover lg:mx-0 lg:h-80 lg:w-full lg:rounded-3xl"
            style={{ objectPosition: `50% ${sampul.y ?? 30}%` }}
          />
        )}
        <h1
          className="text-[clamp(42px,12.5vw,68px)] leading-[1.02] text-balance text-hijau-tua"
          style={{ fontFamily: "var(--font-gloock), serif" }}
        >
          {pasangan}
        </h1>
        <p className="mt-3 text-lg text-pretty">
          {uraiTanggal(tanggal).panjang}. Punya foto dari acara ini? Kirim ke
          mereka langsung dari sini.
        </p>

        <label className="mt-6 block font-semibold">
          Namamu
          <input
            ref={nama}
            maxLength={40}
            autoComplete="name"
            placeholder="Boleh dikosongkan"
            className="mt-1.5 min-h-13 w-full rounded-xl bg-white px-4 font-normal text-tinta placeholder:text-redup outline-offset-3 focus-visible:outline-3 focus-visible:outline-ceri"
          />
        </label>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className={`bg-ceri text-white ${TOMBOL}`}>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={pilih}
              className="sr-only"
            />
            <Images aria-hidden="true" size={34} strokeWidth={1.8} />
            Pilih foto
          </label>
          <label className={`bg-white text-tinta ${TOMBOL}`}>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={pilih}
              className="sr-only"
            />
            <Camera aria-hidden="true" size={34} strokeWidth={1.8} />
            Jepret sekarang
          </label>
        </div>

        <div role="status" className="mt-6 empty:hidden">
          {foto.length > 0 && (
            <>
              <p className="text-2xl font-bold tracking-[-0.02em]">
                {sibuk
                  ? `${beres} dari ${foto.length} terkirim`
                  : gagal
                    ? `${beres} terkirim, ${gagal} belum`
                    : `Makasih, ${beres} foto terkirim!`}
              </p>
              <p className="mt-0.5">
                {sibuk
                  ? "Jangan tutup halaman ini dulu, ya."
                  : gagal
                    ? "Tekan fotonya untuk mencoba lagi."
                    : demo
                      ? "Ini contoh, jadi fotomu tidak dikirim ke mana pun."
                      : "Masih ada? Pilih lagi kapan saja."}
              </p>
            </>
          )}
        </div>
        <p role="alert" className="mt-2 font-semibold text-ceri empty:hidden">
          {galat}
        </p>
        {foto.length > 0 && (
          <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {foto.map((f) => (
              <Foto key={f.id} f={f} onUlang={() => ulang(f)} />
            ))}
          </ul>
        )}

        {kembali && (
          <div className="mt-8">
            <AjakanPasang
              href={kembali}
              terpasang={terpasang}
              tombol="Tambahkan GaleryManten"
            >
              Di acara nanti, tamu membuka halaman ini lewat kode QR di meja.
            </AjakanPasang>
          </div>
        )}
        <div className="mt-auto pt-8">
          <p className="text-[15px] text-pretty text-hijau-gelap">
            Fotomu masuk ke Google Drive {pasangan}. Tamu lain tidak bisa
            melihatnya.
          </p>
          <p className="mt-4 flex items-center gap-2 font-semibold">
            <Lambang className="size-7" />
            Dibuat dengan Reka
          </p>
        </div>
      </div>
    </main>
  );
}

export const GaleriTutup = ({ ada }) => (
  <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
    <Lambang className="size-14" />
    <h1 className="text-3xl font-bold tracking-[-0.03em]">
      {ada ? "Kiriman foto belum dibuka" : "Kode ini tidak dikenal"}
    </h1>
    <p className="text-redup">
      {ada
        ? "Coba lagi nanti, atau tanyakan ke pengantinnya."
        : "Coba scan ulang kode QR di tempat acara."}
    </p>
    <Link href="/" className={`${TAUTAN} ${FOKUS}`}>
      Buka Reka
    </Link>
  </main>
);
