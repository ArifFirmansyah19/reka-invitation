import { useSyncExternalStore } from "react";

// Semua kalimat yang mengajak pengunjung ngobrol dikumpulkan di sini, supaya
// gayanya tetap sama dan gampang diganti.

// "Belum tidur?" hanya tengah malam sampai sebelum pukul 3. Setelah itu orang
// sudah mulai bangun, jadi disapa selamat pagi.
export function salamJam(jam = new Date().getHours()) {
  if (jam < 3) return "Belum tidur?";
  if (jam < 11) return "Selamat pagi!";
  if (jam < 15) return "Selamat siang!";
  if (jam < 18) return "Selamat sore!";
  return "Selamat malam!";
}
// Mengikuti jam dan zona waktu di perangkat pengunjung (WIB, WITA, WIT, atau
// negara lain). Dicek tiap menit, jadi berganti juga kalau halamannya dibiarkan
// terbuka. Sebelum jamnya diketahui, tampil "Hai!".
const tiapMenit = (kabari) => {
  const jam = setInterval(kabari, 60_000);
  return () => clearInterval(jam);
};
export const useSalam = () =>
  useSyncExternalStore(
    tiapMenit,
    () => salamJam(),
    () => "Hai!",
  );

// Tanggapan saat satu kelompok tema didekati kursor
const TANGGAPAN = {
  Adat: "Adat? Keluarga besar pasti terharu.",
  "Zaman now": "Zaman now? Teman-temanmu bakal minta linknya.",
  Elegan: "Elegan? Tenang, tapi susah dilupakan.",
  Floral: "Floral? Manis, seperti ceritanya.",
  Minimalis: "Minimalis? Sedikit kata, langsung kena.",
  Nature: "Nature? Cocok buat yang menikah di luar ruangan.",
  Anime: "Anime? Episode terakhir, akhirnya sah.",
  Islami: "Islami? Dibuka dengan doa.",
  "Tanpa foto": "Tanpa foto? Biar penasaran sampai hari H.",
  Kartun: "Kartun? Dijamin bikin tamu senyum.",
};
export const tanggapan = (nama) =>
  nama
    ? (TANGGAPAN[nama] ?? `${nama}? Pilihan yang bagus.`)
    : "Pilih satu suasana, nanti temanya kami tunjukkan.";

// Judul bagian mencoba, menyapa balik begitu kedua namanya diganti
export function sapaNama({ wanita, pria }, contoh, awal) {
  const a = wanita.trim();
  const b = pria.trim();
  const baru = a && b && a !== contoh.wanita && b !== contoh.pria;
  return baru ? `Hai ${a} dan ${b}, cocok banget!` : awal;
}
