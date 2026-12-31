"use client";

import {
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import FotoProfil from "./FotoProfil";
import TombolKeluar from "./TombolKeluar";
import { PENGATURAN, aktif, didalam, ratakan } from "./menu";
import { useSubmenu } from "./useSubmenu";

// Warna ikon per kelompok, supaya letaknya gampang diingat
const WARNA = [
  "bg-ceri-muda text-ceri",
  "bg-hijau-muda text-hijau-tua",
  "bg-biru-muda text-biru-tua",
];
const KARTU = "overflow-hidden rounded-2xl bg-white";

// Menu yang punya submenu. Halamannya sendiri sudah ada di menu bawah.
function Cabang({ m: { nama, ket, Ikon, ...m }, jalur, warna, children }) {
  const [buka, setBuka] = useSubmenu(m, jalur);
  const id = useId();
  // Tertutup, tapi halaman yang dibuka ada di dalamnya: barisnya tetap ditandai
  const didalamnya = !buka && didalam(jalur, m);
  return (
    <>
      <button
        type="button"
        aria-expanded={buka}
        aria-controls={id}
        onClick={() => setBuka(!buka)}
        className={`flex min-h-16 w-full cursor-pointer items-center gap-3.5 border-b border-garis/70 px-3.5 py-2 text-left active:bg-kabut ${didalamnya ? "bg-ceri-muda/60" : ""} ${FOKUS}`}
      >
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl ${warna}`}
        >
          <Ikon aria-hidden="true" size={21} />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-bold">{nama}</span>
          <span className="block text-sm text-redup">{ket}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          size={20}
          className={`shrink-0 text-redup transition-transform ${buka ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={id}
        inert={!buka}
        className={`grid transition-[grid-template-rows] duration-200 ${buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden *:last:border-b!">{children}</div>
      </div>
    </>
  );
}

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
      // Saat mencari, isi submenu tampil langsung
      isi: kata
        ? ratakan(k.isi).filter(
            (m) =>
              !m.grup &&
              `${m.nama} ${m.ket ?? ""}`.toLowerCase().includes(kata),
          )
        : k.isi,
    }))
    .filter((k) => k.isi.length);
  const baris = ({ href, nama, ket, Ikon, kelas = "" }, warna) => (
    <Link
      key={href}
      href={href}
      replace
      aria-current={aktif(jalur, href) ? "page" : undefined}
      onClick={onTutup}
      className={`flex min-h-16 items-center gap-3.5 border-b border-garis/70 px-3.5 py-2 last:border-0 active:bg-kabut ${aktif(jalur, href) ? "bg-ceri-muda/60" : ""} ${kelas} ${FOKUS}`}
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
        {area.menu.flatMap((k) => ratakan(k.isi)).length > 14 && (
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
            <div className={KARTU}>
              {k.isi.map((m) =>
                m.anak && !kata ? (
                  <Cabang key={m.href} m={m} jalur={jalur} warna={k.warna}>
                    {m.anak.map((a) =>
                      baris({ ...a, kelas: "pl-7" }, "bg-kabut text-tinta"),
                    )}
                  </Cabang>
                ) : (
                  baris(m, k.warna)
                ),
              )}
            </div>
          </section>
        ))}
        {!kata && (
          <>
            <div className={`mt-5 ${KARTU}`}>
              {/* Di halaman admin sudah ada di kelompok Khusus pemilik */}
              {pengguna.peran === "pemilik" &&
                area.beranda !== "/admin" &&
                baris(PENGATURAN, "bg-kabut text-tinta")}
              {baris(
                {
                  href: "/",
                  nama: "Buka website",
                  Ikon: ExternalLink,
                  kelas: "web-laptop:hidden terpasang:border-0",
                },
                "bg-kabut text-tinta",
              )}
              {baris(
                {
                  href: "/aplikasi",
                  nama: "Pasang aplikasi",
                  Ikon: Download,
                  kelas: "terpasang:hidden",
                },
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
