"use client";

import { Save } from "lucide-react";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";

const TULISAN = {
  keluar: [
    "Pekerjaanmu belum disimpan",
    "Simpan sebagai draf dulu? Kalau dibiarkan, perubahan terakhirmu hilang.",
    "Biarkan, keluar saja",
  ],
  tema: [
    "Simpan draf dulu",
    "Setelah tersimpan, datamu bisa dicoba di semua template.",
    "Nanti saja",
  ],
  lihat: [
    "Simpan draf dulu",
    "Setelah tersimpan, kamu bisa melihat hasilnya.",
    "Nanti saja",
  ],
};

// Muncul kalau ada yang belum tersimpan. onBiarkan hanya untuk keluar: pergi
// tanpa menyimpan.
export default function SimpanDulu({
  jenis,
  proses,
  onSimpan,
  onBiarkan,
  onTutup,
}) {
  const [judul, ket, tidak] = TULISAN[jenis];
  return (
    <Jendela judul={judul} onTutup={onTutup}>
      <p className="mb-5 text-pretty text-redup">{ket}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={proses}
          onClick={onSimpan}
          className={gayaTombol("utama")}
        >
          <Save aria-hidden="true" size={19} />
          {proses ? "Menyimpan" : "Ya, simpan draf"}
        </button>
        <button
          type="button"
          disabled={proses}
          onClick={jenis === "keluar" ? onBiarkan : onTutup}
          className={gayaTombol("garis")}
        >
          {tidak}
        </button>
      </div>
    </Jendela>
  );
}
