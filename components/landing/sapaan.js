import { useSyncExternalStore } from "react";

// Semua kalimat yang mengajak pengunjung ngobrol dikumpulkan di sini, supaya
// gayanya tetap sama dan gampang diganti.

// "Belum tidur?" hanya tengah malam sampai sebelum pukul 3. Setelah itu orang
// sudah mulai bangun, jadi disapa selamat pagi.
export function salamJam(jam = new Date().getHours(), en = false) {
  if (en) {
    if (jam < 3) return "Still up?";
    if (jam < 12) return "Good morning!";
    return jam < 18 ? "Good afternoon!" : "Good evening!";
  }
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
export const useSalam = (en) =>
  useSyncExternalStore(
    tiapMenit,
    () => salamJam(undefined, en),
    () => (en ? "Hi!" : "Hai!"),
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
// Nama suasana dan tanggapannya untuk halaman bahasa Inggris
const INGGRIS = {
  Adat: ["Traditional", "Traditional? The whole family will love it."],
  "Zaman now": ["Playful", "Playful? Your friends will ask for the link."],
  Elegan: ["Elegant", "Elegant? Quiet, but hard to forget."],
  Floral: ["Floral", "Floral? As sweet as your story."],
  Minimalis: ["Minimalist", "Minimalist? Few words, straight to the heart."],
  Nature: ["Nature", "Nature? Made for outdoor weddings."],
  Anime: ["Anime", "Anime? The final episode, at last."],
  Islami: ["Islamic", "Islamic? Opens with a prayer."],
  "Tanpa foto": ["No photo", "No photo? Keep them guessing until the day."],
  Kartun: ["Cartoon", "Cartoon? Guaranteed to make guests smile."],
};
export const namaSuasana = (nama, en) => (en && INGGRIS[nama]?.[0]) || nama;
export function tanggapan(nama, en) {
  if (en)
    return nama
      ? (INGGRIS[nama]?.[1] ?? "Great choice.")
      : "Pick a mood and we will show you the themes.";
  return nama
    ? (TANGGAPAN[nama] ?? `${nama}? Pilihan yang bagus.`)
    : "Pilih satu suasana, nanti temanya kami tunjukkan.";
}

// Judul bagian mencoba, menyapa balik begitu kedua namanya diganti
export function sapaNama({ wanita, pria }, contoh, awal, en) {
  const a = wanita.trim();
  const b = pria.trim();
  const baru = a && b && a !== contoh.wanita && b !== contoh.pria;
  if (!baru) return awal;
  return en
    ? `Hi ${a} and ${b}, it suits you!`
    : `Hai ${a} dan ${b}, cocok banget!`;
}
