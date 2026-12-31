"use client";

import { useState } from "react";
import { KOLOM } from "@/components/admin/gaya";
import { MAKS_KATA } from "@/lib/susun";

const PILIHAN = [
  [
    "Umum",
    [
      [
        "Terima kasih dan sampai jumpa",
        "Terima kasih atas doa dan kehadirannya. Sampai jumpa di hari bahagia kami.",
      ],
      [
        "Resmi",
        "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak, Ibu, dan Saudara berkenan hadir serta memberikan doa restu.",
      ],
      ["Santai", "Datang ya. Hari itu tidak akan lengkap tanpa kamu."],
      [
        "Untuk yang tidak bisa datang",
        "Kalau belum bisa hadir, doa dari jauh pun sangat berarti bagi kami. Terima kasih.",
      ],
      [
        "Atas nama keluarga",
        "Kami beserta keluarga besar mengucapkan terima kasih atas doa, restu, dan kehadirannya.",
      ],
    ],
  ],
  [
    "Menurut agama",
    [
      [
        "Islam",
        "Atas kehadiran dan doa restunya, kami ucapkan terima kasih. Wassalamu'alaikum warahmatullahi wabarakatuh.",
      ],
      [
        "Kristen dan Katolik",
        "Terima kasih atas doa dan kehadirannya. Tuhan Yesus memberkati.",
      ],
      [
        "Hindu",
        "Atas kehadiran dan doa restunya, kami ucapkan terima kasih. Om Shanti, Shanti, Shanti, Om.",
      ],
      [
        "Buddha",
        "Terima kasih atas doa dan kehadirannya. Semoga semua makhluk hidup berbahagia.",
      ],
    ],
  ],
];
const SEMUA = PILIHAN.flatMap(([, daftar]) => daftar);
const SENDIRI = "sendiri";

// Kalimat penutup: tinggal pilih, atau tulis sendiri. Kosong berarti memakai
// kalimat bawaan temanya.
export default function Penutup({ nilai = "", onUbah }) {
  const [menulis, setMenulis] = useState(false);
  const cocok = SEMUA.find(([, kalimat]) => kalimat === nilai)?.[0];
  const pilih = menulis || (nilai && !cocok) ? SENDIRI : (cocok ?? "");
  return (
    <div className="grid gap-3">
      <select
        aria-label="Ucapan penutup"
        value={pilih}
        onChange={(e) => {
          const baru = e.target.value;
          setMenulis(baru === SENDIRI);
          // Tulis sendiri dimulai dari kalimat yang tadi dipilih
          if (baru !== SENDIRI)
            onUbah(SEMUA.find(([nama]) => nama === baru)?.[1] ?? "");
        }}
        className={KOLOM}
      >
        <option value="">Bawaan tema</option>
        {PILIHAN.map(([kelompok, daftar]) => (
          <optgroup key={kelompok} label={kelompok}>
            {daftar.map(([nama]) => (
              <option key={nama}>{nama}</option>
            ))}
          </optgroup>
        ))}
        <option value={SENDIRI}>Tulis sendiri</option>
      </select>
      {pilih === SENDIRI ? (
        <textarea
          rows={3}
          aria-label="Tulis ucapan penutup"
          maxLength={MAKS_KATA.penutup}
          value={nilai}
          onChange={(e) => {
            setMenulis(true);
            onUbah(e.target.value);
          }}
          placeholder="Contoh: Terima kasih sudah menjadi bagian dari cerita kami."
          className={KOLOM}
        />
      ) : (
        <p className="rounded-xl bg-kabut px-4 py-3 text-pretty lg:rounded">
          {nilai || "Memakai kalimat penutup yang sudah ada di temanya."}
        </p>
      )}
    </div>
  );
}
