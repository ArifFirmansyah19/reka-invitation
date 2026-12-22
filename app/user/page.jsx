"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const DATA_UNDANGAN = [
  {
    id: "1",
    pasangan: "Arif & Dinda",
    tanggal: "20 Desember 2026",
    tempat: "Gedung Serbaguna Harmoni, Jambi",
    tema: "Hijau Daun Elegan",
    link: "reka.id/arif-dinda",
    hrefLink: "/undangan/arif-dinda",
    hrefEdit: "/undangan/editor?slug=arif-dinda",
    status: "Sudah Tayang",
    totalTamu: 150,
    hadir: 98,
    ucapan: 42,
    catatan:
      "Undangan akad dan resepsi sudah aktif serta siap dibagikan ke tamu.",
  },
  {
    id: "2",
    pasangan: "Arif & Dinda (Syukuran)",
    tanggal: "27 Desember 2026",
    tempat: "Pendopo Agung, Merangin",
    tema: "Klasik Nusantara",
    link: "reka.id/arif-dinda-syukuran",
    hrefLink: "/undangan/arif-dinda-syukuran",
    hrefEdit: "/undangan/editor?slug=arif-dinda-syukuran",
    status: "Masih Konsep",
    totalTamu: 80,
    hadir: 0,
    ucapan: 0,
    catatan: "Masih tahap penyesuaian foto galeri dan susunan acara.",
  },
];

export default function UserPage() {
  const [daftar] = useState(DATA_UNDANGAN);
  const [dipilihId, setDipilihId] = useState(null);
  const [tersalin, setTersalin] = useState("");

  const detail = useMemo(
    () => daftar.find((item) => item.id === dipilihId) || null,
    [daftar, dipilihId],
  );

  const salinLink = (e, item) => {
    e.stopPropagation();
    navigator.clipboard
      ?.writeText(`${window.location.origin}${item.hrefLink}`)
      .catch(() => {});
    setTersalin(item.id);
    setTimeout(() => setTersalin(""), 2000);
  };

  return (
    <div className="w-full space-y-6">
      {/* Ringkasan Angka */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#193526]/12 bg-gradient-to-br from-[#163023] to-[#26523b] p-5 text-[#faf8f3]">
          <p className="text-xs text-emerald-100/80">Tamu dipastikan hadir</p>
          <p className="mt-2 text-2xl font-semibold">98 Orang</p>
        </div>

        <div className="rounded-2xl border border-[#193526]/12 bg-[#e5efe8] p-5">
          <p className="text-xs text-[#294f3c]">Total nama tamu</p>
          <p className="mt-2 text-2xl font-semibold text-[#142c20]">150 Nama</p>
        </div>

        <div className="rounded-2xl border border-[#c7a35c]/30 bg-[#f8f1e1] p-5">
          <p className="text-xs text-[#75581d]">Ucapan &amp; doa masuk</p>
          <p className="mt-2 text-2xl font-semibold text-[#594112]">
            42 Ucapan
          </p>
        </div>
      </div>

      {/* Daftar Undangan */}
      <section className="w-full rounded-2xl border border-[#193526]/12 bg-[#faf8f3] p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-stone-900">
            Undangan Anda
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Tekan salah satu undangan untuk melihat rinciannya.
          </p>
        </div>

        <div className="space-y-3">
          {daftar.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => setDipilihId(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setDipilihId(item.id);
                }
              }}
              className="cursor-pointer rounded-2xl border border-[#193526]/12 bg-[#f4f1ea] p-4 transition hover:border-[#193526]/30 hover:bg-[#ece7dc] sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.status === "Sudah Tayang"
                          ? "bg-[#dcebe2] text-[#173626]"
                          : "bg-[#f6ebd2] text-[#73571d]"
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="text-xs text-stone-500">
                      {item.tanggal}
                    </span>
                  </div>

                  <h3 className="break-words font-serif text-xl font-medium text-stone-900">
                    {item.pasangan}
                  </h3>

                  <p className="break-all text-xs text-[#294f3c]">
                    {item.link}
                  </p>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-wrap gap-2 sm:shrink-0"
                >
                  <button
                    type="button"
                    onClick={(e) => salinLink(e, item)}
                    className="rounded-xl border border-[#193526]/15 bg-[#faf8f3] px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-[#ebe6da]"
                  >
                    {tersalin === item.id ? "Tersalin" : "Salin Link"}
                  </button>
                  <Link
                    href={item.hrefEdit}
                    className="rounded-xl bg-[#193526] px-3.5 py-2 text-xs font-medium text-[#faf8f3] hover:bg-[#244c37]"
                  >
                    Ubah Isi
                  </Link>
                  <Link
                    href={item.hrefLink}
                    className="rounded-xl bg-[#e5efe8] px-3.5 py-2 text-xs font-medium text-[#193526] hover:bg-[#d5e5da]"
                  >
                    Lihat
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kotak Detail Saat Data Diklik */}
      {detail && (
        <div
          onClick={() => setDipilihId(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-3 sm:items-center sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#193526]/15 bg-[#faf8f3] p-5 text-stone-800 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#193526]/10 pb-4">
              <div className="min-w-0">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    detail.status === "Sudah Tayang"
                      ? "bg-[#dcebe2] text-[#173626]"
                      : "bg-[#f6ebd2] text-[#73571d]"
                  }`}
                >
                  {detail.status}
                </span>
                <h3 className="mt-2 break-words font-serif text-xl font-medium text-stone-900">
                  {detail.pasangan}
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  {detail.tema} • {detail.tanggal}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDipilihId(null)}
                className="shrink-0 rounded-xl bg-[#efeae0] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-[#e4ddd0]"
              >
                Tutup
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#193526]/10 bg-[#f7f5ef] p-3">
                  <p className="text-[11px] text-stone-400">Daftar Tamu</p>
                  <p className="mt-1 text-sm font-semibold text-stone-900">
                    {detail.totalTamu}
                  </p>
                </div>
                <div className="rounded-xl border border-[#193526]/10 bg-[#e7f0ea] p-3">
                  <p className="text-[11px] text-[#294f3c]">Hadir</p>
                  <p className="mt-1 text-sm font-semibold text-[#142c20]">
                    {detail.hadir}
                  </p>
                </div>
                <div className="rounded-xl border border-[#193526]/10 bg-[#f8f1e1] p-3">
                  <p className="text-[11px] text-[#75581d]">Ucapan</p>
                  <p className="mt-1 text-sm font-semibold text-[#594112]">
                    {detail.ucapan}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-[#193526]/10 bg-[#f7f5ef] p-3.5">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
                  <span className="text-stone-400">Tautan Undangan</span>
                  <span className="break-all font-medium text-[#294f3c] sm:text-right">
                    {detail.link}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
                  <span className="text-stone-400">Lokasi Acara</span>
                  <span className="break-words font-medium text-stone-800 sm:text-right">
                    {detail.tempat}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#193526]/10 bg-[#f3ede0]/70 p-3.5">
                <p className="text-[11px] font-medium text-stone-500">
                  Catatan Undangan
                </p>
                <p className="mt-1 break-words leading-relaxed text-stone-700">
                  {detail.catatan}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 border-t border-[#193526]/10 pt-4 sm:flex-row">
              <Link
                href={detail.hrefEdit}
                className="flex-1 rounded-xl bg-[#193526] px-4 py-2.5 text-center text-xs font-medium text-[#faf8f3] hover:bg-[#244c37]"
              >
                Ubah Isi Undangan
              </Link>
              <Link
                href={detail.hrefLink}
                className="flex-1 rounded-xl bg-[#e5efe8] px-4 py-2.5 text-center text-xs font-medium text-[#193526] hover:bg-[#d5e5da]"
              >
                Buka Undangan
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
