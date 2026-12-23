"use client";

import Link from "next/link";
import { useState } from "react";
import { Kepala, Status, waktuAcara } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { uraiTanggal } from "@/lib/tanggal";
import { langkah, statusSaya } from "./langkah";

const URUTAN = ["draf", "menunggu", "aktif", "habis", "nonaktif"];

const NAMA = {
  draf: "Draf",
  menunggu: "Siap tayang",
  aktif: "Tayang",
  habis: "Masa habis",
  nonaktif: "Nonaktif",
};

function Kartu({ u }) {
  const berikut = langkah(u);
  return (
    <li className="grid grid-cols-[108px_1fr] gap-4 rounded-2xl bg-white p-3 sm:grid-cols-[150px_1fr] lg:border lg:border-garis">
      <Link
        href={`/user/undangan/${u.id}`}
        aria-label={`Atur undangan ${u.pasangan}`}
        className={`min-h-37 rounded-xl ${FOKUS}`}
        style={{ background: u.latar }}
      />
      <div className="flex min-w-0 flex-col items-start py-1">
        <Status id={statusSaya(u.keadaan, u.lunas_pada)} />
        <h2 className="mt-2 text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
          {u.pasangan}
        </h2>
        <p className="text-sm text-redup">
          {uraiTanggal(u.tanggal_acara).pendek},{" "}
          {waktuAcara(u.sisa).toLowerCase()}
        </p>
        <p className="mt-1.5 text-[15px]">
          {u.keadaan === "aktif" || u.keadaan === "habis"
            ? `Dibuka ${u.dibuka} kali, ${u.hadir} akan hadir`
            : berikut.ket}
        </p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3">
          <Link
            href={berikut.href}
            className={gayaTombol(berikut.penting ? "utama" : "garis")}
          >
            {berikut.tombol}
          </Link>
          {berikut.href !== `/user/undangan/${u.id}` && (
            <Link
              href={`/user/undangan/${u.id}`}
              className={gayaTombol("teks")}
            >
              Atur
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

export default function DaftarSaya({ undangan }) {
  const [saring, setSaring] = useState("semua");
  const jumlah = (s) => undangan.filter((u) => u.keadaan === s).length;
  const ada = URUTAN.filter(jumlah);
  const terpilih = ada.includes(saring) ? saring : "semua";
  const hasil = undangan.filter(
    (u) => terpilih === "semua" || u.keadaan === terpilih,
  );
  return (
    <>
      <Kepala
        judul="Undangan saya"
        aksiHp={false}
        aksi={
          <Link href="/user/buat" className={gayaTombol("utama")}>
            Buat undangan
          </Link>
        }
      />
      {undangan.length === 0 ? (
        <section className="rounded-3xl bg-[#8C1D3F] p-6 text-white lg:rounded-lg lg:p-8">
          <h2 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance">
            Buat undangan pertamamu
          </h2>
          <p className="mt-2 max-w-[48ch] text-white/85">
            Pilih tema, isi nama dan tanggal, lalu lihat hasilnya. Bayarnya
            nanti, saat undangan mau ditayangkan.
          </p>
          <Link
            href="/user/buat"
            className="mt-5 inline-flex min-h-13 items-center rounded-xl bg-white px-6 font-bold text-tinta outline-offset-3 hover:bg-kabut focus-visible:outline-3 focus-visible:outline-white lg:rounded"
          >
            Mulai buat
          </Link>
        </section>
      ) : (
        <>
          {ada.length > 1 && (
            <div
              role="group"
              aria-label="Saring status"
              className="-mx-4 mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-0"
            >
              {["semua", ...ada].map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={terpilih === s}
                  onClick={() => setSaring(s)}
                  className={`min-h-11 shrink-0 max-lg:rounded-full max-lg:border ${pilihan(terpilih === s)} ${FOKUS}`}
                >
                  {s === "semua" ? "Semua" : NAMA[s]} (
                  {s === "semua" ? undangan.length : jumlah(s)})
                </button>
              ))}
            </div>
          )}
          <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
            {hasil.map((u) => (
              <Kartu key={u.id} u={u} />
            ))}
          </ul>
          <Link
            href="/user/booth"
            className={`mt-4 flex items-center justify-between gap-4 rounded-2xl bg-[#FFC2CC] p-5 lg:mt-6 ${FOKUS}`}
          >
            <span>
              <span className="block text-2xl font-extrabold tracking-[-0.045em]">
                RekaBooth
              </span>
              <span className="block max-w-[44ch] text-pretty">
                Photobooth di HP tiap tamu, fotonya masuk ke Google Drive kamu.
              </span>
            </span>
            <span className="shrink-0 font-bold underline underline-offset-[5px]">
              Lihat
            </span>
          </Link>
        </>
      )}
    </>
  );
}
