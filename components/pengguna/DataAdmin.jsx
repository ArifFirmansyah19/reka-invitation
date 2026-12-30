"use client";

import { CircleCheckBig } from "lucide-react";
import { useState } from "react";
import EditorUndangan from "@/components/admin/EditorUndangan";
import { gayaTombol } from "@/components/admin/gaya";
import { kirimDataAdmin } from "./aksi";

// Untuk undangan yang dibuatkan admin: pelanggan mengisi datanya lengkap, lalu
// WhatsApp admin terbuka dengan pesan yang sudah berisi datanya. kirim berisi
// tautan WhatsApp tiap admin, null kalau datanya belum dikirim.
export default function DataAdmin({ kirim, lunas, ...editor }) {
  const [ubah, setUbah] = useState(false);
  if (kirim && !ubah)
    return (
      <section
        id="isi-data"
        className="scroll-mt-20 rounded-2xl bg-hijau-muda p-5 text-hijau-tua lg:p-6"
      >
        <h2 className="flex items-center gap-2.5 text-xl font-bold tracking-[-0.02em]">
          <CircleCheckBig aria-hidden="true" size={23} className="shrink-0" />
          Datamu sudah terkirim
        </h2>
        <p className="mt-1.5 max-w-[54ch] text-pretty">
          {lunas
            ? "Admin sedang menyusunnya. Ada yang berubah? Kabari lewat WhatsApp."
            : "Pesan WhatsApp-nya belum terkirim? Tekan tombol di bawah, lalu kirim."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {kirim.map((k, i) => (
            <a
              key={k.href}
              href={k.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`max-sm:w-full ${gayaTombol(i ? "garis" : "utama")}`}
            >
              WhatsApp {k.nama}
            </a>
          ))}
          {!lunas && (
            <button
              type="button"
              onClick={() => setUbah(true)}
              className={gayaTombol("teks")}
            >
              Ubah data
            </button>
          )}
        </div>
      </section>
    );
  return (
    <div id="isi-data" className="scroll-mt-20">
      <h2 className="text-2xl font-bold tracking-[-0.03em]">
        Isi data untuk admin
      </h2>
      <p className="mt-1.5 mb-7 max-w-[56ch] text-pretty text-redup">
        Setelah lengkap, tekan Kirim ke admin. WhatsApp terbuka dengan datamu di
        dalamnya, jadi tidak perlu mengetik lagi.
      </p>
      <EditorUndangan
        {...editor}
        aksi={kirimDataAdmin}
        pakaiDraf
        untukAdmin
        onBerhasil={({ wa }) => {
          if (!wa) return;
          setUbah(false);
          // Kalau browser menolak, tombol WhatsApp-nya tetap ada di halaman
          const tab = window.open(wa, "_blank");
          if (tab) tab.opener = null;
        }}
      />
    </div>
  );
}
