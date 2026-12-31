"use client";

import { Check, Database, ExternalLink, HardDrive, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { GAWAT, PAKET_SUPABASE, WASPADA, tulisBesar } from "@/lib/penyimpanan";
import { Kepala } from "./Bagian";
import { TombolAksi } from "./Formulir";
import { tandaiPaketSupabase } from "./aksi";
import { gayaTombol } from "./gaya";

const BAGIAN = {
  database: {
    nama: "Database",
    ket: "Pesanan, isi undangan, tamu, ucapan, dan chat",
    Ikon: Database,
    tulis: tulisBesar,
  },
  file: {
    nama: "File",
    ket: "Foto, lagu, bukti bayar, dan file chat",
    Ikon: HardDrive,
    tulis: tulisBesar,
  },
  akun: {
    nama: "Akun yang masuk",
    ket: "Dalam 30 hari terakhir",
    Ikon: Users,
    tulis: (n) => `${n.toLocaleString("id-ID")} akun`,
  },
};

const FILE = {
  undangan: "Foto undangan",
  logo: "Logo bank",
  musik: "Lagu",
  profil: "Foto profil",
  bukti: "Bukti bayar",
  chat: "Foto dan dokumen chat",
  testimoni: "Foto testimoni",
  cadangan: "Cadangan database",
};

const warna = (persen) =>
  persen >= GAWAT
    ? ["bg-ceri", "text-ceri"]
    : persen >= WASPADA
      ? ["bg-kuning-tua", "text-kuning-tua"]
      : ["bg-hijau-gelap", "text-hijau-gelap"];

function Meter({ id, pakai, batas }) {
  const { nama, ket, Ikon, tulis } = BAGIAN[id];
  const persen = (pakai / batas) * 100;
  const [isi, huruf] = warna(persen);
  const sisa = batas - pakai;
  return (
    <li className="flex flex-col rounded-2xl border border-garis bg-white p-5 max-lg:border-0">
      <div className="flex items-start gap-3">
        <Ikon aria-hidden="true" size={24} className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-snug font-bold">{nama}</h2>
          <p className="text-sm text-redup">{ket}</p>
        </div>
        <p className={`text-lg font-bold ${huruf}`}>
          {persen < 1 ? "<1" : Math.floor(persen)}%
        </p>
      </div>
      <div
        role="meter"
        aria-label={`${nama} terpakai`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, Math.floor(persen))}
        className="mt-5 h-3 overflow-hidden rounded-full bg-kabut max-lg:bg-garis/70"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none ${isi}`}
          style={{ width: `${Math.min(100, Math.max(2, persen))}%` }}
        />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-redup">Terpakai</dt>
          <dd className="text-xl font-bold tracking-[-0.02em]">
            {tulis(pakai)}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-redup">
            {sisa < 0 ? "Lewat" : "Sisa"}, dari {tulis(batas)}
          </dt>
          <dd className="text-xl font-bold tracking-[-0.02em]">
            {tulis(Math.abs(sisa))}
          </dd>
        </div>
      </dl>
    </li>
  );
}

function Kabar({ persen, penuh, paket }) {
  if (persen < WASPADA) return null;
  // Kalau ada yang sudah lewat, cukup itu yang disebut
  const nama = penuh
    .filter((b) => persen < 100 || b.pakai >= b.batas)
    .map((b) => BAGIAN[b.id].nama)
    .join(" dan ");
  return (
    <p
      className={`mb-6 max-w-[80ch] rounded-2xl px-4 py-3 font-semibold text-pretty max-lg:mb-4 ${persen >= GAWAT ? "bg-ceri-muda text-ceri" : "bg-kuning-muda text-kuning-tua"}`}
    >
      {nama} {persen >= 100 ? "sudah melewati batas" : "hampir penuh"}.{" "}
      {paket === "free"
        ? "Naikkan ke paket Pro, atau hapus file yang sudah tidak dipakai."
        : "Tambah kuotanya di Supabase, atau hapus file yang sudah tidak dipakai."}{" "}
      Kalau dibiarkan lewat batas, Supabase bisa menghentikan website sementara.
    </p>
  );
}

const Luar = ({ href, gaya, children }) => (
  <a href={href} target="_blank" rel="noreferrer" className={gayaTombol(gaya)}>
    {children}
    <ExternalLink aria-hidden="true" size={18} />
  </a>
);

const JEDA = 5000;

// Angkanya diambil ulang selama halamannya terlihat, dan langsung begitu
// halamannya dibuka lagi
function useLangsung(awal) {
  const [data, setData] = useState(awal);
  const [putus, setPutus] = useState(false);
  const [dari, setDari] = useState(awal);
  if (dari !== awal) {
    setDari(awal);
    setData(awal);
  }
  useEffect(() => {
    let batal = false;
    let jam;
    const ambil = async () => {
      clearTimeout(jam);
      if (document.hidden) return;
      const d = await fetch("/api/penyimpanan", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      if (batal) return;
      setPutus(!d);
      if (d) setData(d);
      clearTimeout(jam);
      jam = setTimeout(ambil, JEDA);
    };
    jam = setTimeout(ambil, JEDA);
    document.addEventListener("visibilitychange", ambil);
    return () => {
      batal = true;
      clearTimeout(jam);
      document.removeEventListener("visibilitychange", ambil);
    };
  }, [awal]);
  return [data, putus];
}

export default function Penyimpanan({ awal }) {
  const [{ paket, bagian, persen, file }, putus] = useLangsung(awal);
  const penuh = bagian.filter((b) => (b.pakai / b.batas) * 100 >= WASPADA);
  const rinci = Object.entries(file)
    .filter(([, b]) => b > 0)
    .sort((a, b) => b[1] - a[1]);
  return (
    <>
      <Kepala judul="Penyimpanan">
        Semua data Reka disimpan di Supabase, sekarang memakai paket{" "}
        {PAKET_SUPABASE[paket].nama}.{" "}
        {persen < WASPADA && "Tempatnya masih longgar."}
      </Kepala>
      <p
        role="status"
        className="-mt-3 mb-5 flex items-center gap-2 text-sm font-semibold max-lg:mt-0 max-lg:mb-4"
      >
        <span
          aria-hidden="true"
          className={`size-2.5 rounded-full ${putus ? "bg-ceri" : "bg-hijau-gelap motion-safe:animate-pulse"}`}
        />
        {putus ? "Sambungan terputus, mencoba lagi" : "Diperbarui langsung"}
      </p>
      <Kabar persen={persen} penuh={penuh} paket={paket} />
      <ul className="grid gap-4 max-lg:gap-3 lg:grid-cols-3">
        {bagian.map((b) => (
          <Meter key={b.id} {...b} />
        ))}
      </ul>

      <div className="mt-10 grid gap-x-14 gap-y-10 max-lg:mt-6 max-lg:gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section>
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            Isi file
          </h2>
          <dl className="border-t border-garis max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white max-lg:px-4">
            {rinci.map(([id, b]) => (
              <div
                key={id}
                className="flex justify-between gap-4 border-b border-garis py-3.5 max-lg:last:border-0"
              >
                <dt>{FILE[id] ?? id}</dt>
                <dd className="font-bold whitespace-nowrap">{tulisBesar(b)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            Paket Supabase
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {Object.entries(PAKET_SUPABASE).map(([id, p]) => {
              const dipakai = id === paket;
              return (
                <li
                  key={id}
                  className={`flex flex-col rounded-2xl border-[1.5px] bg-white p-5 ${dipakai ? "border-ceri" : "border-garis"}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-bold">{p.nama}</h3>
                    {dipakai && (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-ceri">
                        <Check aria-hidden="true" size={17} />
                        Dipakai sekarang
                      </span>
                    )}
                  </div>
                  <p className="font-semibold">{p.harga}</p>
                  <ul className="mt-3 mb-5 text-redup">
                    {p.isi.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  {!dipakai && (
                    <div className="mt-auto">
                      <TombolAksi
                        aksi={tandaiPaketSupabase}
                        data={{ paket: id }}
                        yakin={`Tandai Reka memakai paket ${p.nama}? Ini hanya mengubah hitungan di halaman ini, paketnya tetap diatur di Supabase.`}
                      >
                        Sudah pakai {p.nama}
                      </TombolAksi>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Luar
              href="https://supabase.com/dashboard/org/_/billing"
              gaya="utama"
            >
              {paket === "free" ? "Naikkan paket" : "Atur paket"}
            </Luar>
            <Luar
              href="https://supabase.com/dashboard/org/_/usage"
              gaya="garis"
            >
              Lihat di Supabase
            </Luar>
          </div>
          <p className="mt-4 max-w-[62ch] text-pretty text-redup">
            Paketnya dibeli di Supabase.{" "}
            {paket === "free" &&
              "Setelah naik, tekan tombol Sudah pakai Pro supaya batas di halaman ini ikut berubah."}{" "}
            Kuotanya dipakai bersama project lain di akun Supabase yang sama,
            sedangkan angka di sini hanya Reka.
          </p>
        </section>
      </div>
    </>
  );
}
