"use client";

import { Save } from "lucide-react";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";

// Muncul saat mau meninggalkan halaman dengan isian yang belum tersimpan.
// Menyimpannya wajib. Keluar tanpa menyimpan baru ditawarkan kalau
// penyimpanannya gagal, supaya tidak terjebak di sini.
export default function SimpanDulu({
  galat,
  proses,
  onSimpan,
  onBiarkan,
  onTutup,
}) {
  return (
    <Jendela judul="Simpan dulu sebelum pindah" onTutup={onTutup}>
      <p className="text-pretty text-redup">
        Isian terakhirmu belum tersimpan. Yang masih kosong bisa dilengkapi
        kapan saja.
      </p>
      <p role="alert" className="mt-3 font-semibold text-ceri empty:hidden">
        {!proses && galat}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={proses}
          onClick={onSimpan}
          className={gayaTombol("utama")}
        >
          <Save aria-hidden="true" size={19} />
          {proses ? "Menyimpan" : "Simpan dan lanjut"}
        </button>
        <button
          type="button"
          disabled={proses}
          onClick={onTutup}
          className={gayaTombol("garis")}
        >
          Tetap di sini
        </button>
        {galat && (
          <button
            type="button"
            disabled={proses}
            onClick={onBiarkan}
            className={`sm:col-span-2 ${gayaTombol("teks")}`}
          >
            Keluar tanpa menyimpan
          </button>
        )}
      </div>
    </Jendela>
  );
}
