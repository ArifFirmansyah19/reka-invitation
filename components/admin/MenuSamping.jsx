"use client";

import {
  ArrowLeftRight,
  ChevronRight,
  ExternalLink,
  Search,
  Smartphone,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import FotoProfil from "./FotoProfil";
import TombolKeluar from "./TombolKeluar";
import { aktif } from "./menu";

// Warna ikon per kelompok, supaya letaknya gampang diingat
const WARNA = [
  "bg-ceri-muda text-ceri",
  "bg-hijau-muda text-hijau-tua",
  "bg-biru-muda text-biru-tua",
];
const KARTU = "overflow-hidden rounded-2xl bg-white";

// Semua menu di HP, keluar dari samping kiri. angka: { href: jumlah baru }.
export default function MenuSamping({
  area,
  jalur,
  pengguna,
  angka = {},
  onTutup,
}) {
  const ref = useRef(null);
  const [cari, setCari] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // Tombol kembali di HP menutup menunya, bukan pindah halaman
    window.history.pushState(
      { ...window.history.state, menu: 1 },
      "",
      window.location.href,
    );
    const mundur = () => onTutup();
    window.addEventListener("popstate", mundur);
    return () => {
      window.removeEventListener("popstate", mundur);
      dialog.close();
    };
  }, [onTutup]);
  const tutup = () => window.history.back();

  const kata = cari.trim().toLowerCase();
  const kelompok = area.menu
    .filter((k) => !k.pemilik || pengguna.peran === "pemilik")
    .map((k, i) => ({
      ...k,
      warna: WARNA[i % WARNA.length],
      isi: k.isi.filter((m) =>
        `${m.nama} ${m.ket ?? ""}`.toLowerCase().includes(kata),
      ),
    }))
    .filter((k) => k.isi.length);
  const baris = ({ href, nama, ket, Ikon }, warna) => (
    <Link
      key={href}
      href={href}
      replace
      aria-current={aktif(jalur, href) ? "page" : undefined}
      onClick={onTutup}
      className={`flex min-h-16 items-center gap-3.5 border-b border-garis/70 px-3.5 py-2 last:border-0 active:bg-kabut ${aktif(jalur, href) ? "bg-ceri-muda/60" : ""} ${FOKUS}`}
    >
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-xl ${warna}`}
      >
        <Ikon aria-hidden="true" size={21} />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block font-bold">{nama}</span>
        {ket && <span className="block text-sm text-redup">{ket}</span>}
      </span>
      {angka[href] > 0 && (
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-ceri px-1.5 text-sm font-bold text-white">
          {angka[href]}
          <span className="sr-only"> baru</span>
        </span>
      )}
      <ChevronRight
        aria-hidden="true"
        size={19}
        className="shrink-0 text-redup"
      />
    </Link>
  );
  return (
    <dialog
      ref={ref}
      aria-label={area.label}
      onCancel={(e) => {
        e.preventDefault();
        tutup();
      }}
      onClick={(e) => e.target === e.currentTarget && tutup()}
      className="m-0 mr-auto h-dvh max-h-none w-[min(90vw,400px)] max-w-none flex-col overflow-hidden rounded-r-3xl bg-kabut text-tinta backdrop:bg-tinta/55 open:flex motion-safe:animate-geser"
    >
      <div className="shrink-0 bg-white px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3.5">
        <div className="flex items-center gap-3">
          <Link
            href={area.akun}
            replace
            onClick={onTutup}
            className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl ${FOKUS}`}
          >
            <FotoProfil pengguna={pengguna} className="size-13 text-xl" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-lg font-bold">
                {pengguna.nama || pengguna.email}
              </span>
              <span className="text-sm text-redup">Lihat akun saya</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup menu"
            className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-kabut active:bg-garis ${FOKUS}`}
          >
            <X aria-hidden="true" size={23} />
          </button>
        </div>
        {area.menu.flatMap((k) => k.isi).length > 14 && (
          <label className="mt-3.5 flex min-h-12 items-center gap-2.5 rounded-full bg-kabut px-4 has-focus-visible:outline-3 has-focus-visible:outline-ceri">
            <Search aria-hidden="true" size={19} className="text-redup" />
            <input
              type="search"
              aria-label="Cari menu"
              placeholder="Cari menu"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-redup"
            />
          </label>
        )}
      </div>
      <nav
        aria-label="Semua menu"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pt-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
      >
        {!kelompok.length && (
          <p className="px-2 py-6 text-redup">Menunya tidak ada.</p>
        )}
        {kelompok.map((k) => (
          <section key={k.nama ?? "utama"}>
            <h2 className="px-2 pt-4 pb-2 font-bold">{k.nama ?? "Utama"}</h2>
            <div className={KARTU}>{k.isi.map((m) => baris(m, k.warna))}</div>
          </section>
        ))}
        {!kata && (
          <>
            <div className={`mt-5 ${KARTU}`}>
              {pengguna.peran !== "pengguna" &&
                baris(
                  { ...area.lintas, Ikon: ArrowLeftRight },
                  "bg-kabut text-tinta",
                )}
              {baris(
                { href: "/aplikasi", nama: "Pasang di HP", Ikon: Smartphone },
                "bg-kabut text-tinta",
              )}
              {baris(
                { href: "/", nama: "Buka website", Ikon: ExternalLink },
                "bg-kabut text-tinta",
              )}
            </div>
            <TombolKeluar
              className={`mt-4 flex min-h-14 w-full items-center justify-center gap-2.5 font-bold text-ceri active:bg-ceri-muda ${KARTU} ${FOKUS}`}
            />
          </>
        )}
      </nav>
    </dialog>
  );
}
