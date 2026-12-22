// Ubah harga dan isi paket di sini. Tabel, kartu HP, dan jawaban chat ikut berubah.
export const PAKET = [
  {
    id: "hemat",
    nama: "Hemat",
    harga: 49000,
    ringkas:
      "Semua tema, link untuk 100 tamu, konfirmasi hadir, ucapan, dan 3 foto. Tayang 3 bulan.",
  },
  {
    id: "lengkap",
    nama: "Lengkap",
    harga: 99000,
    ringkas:
      "Semua isi Hemat, tamu tanpa batas, 20 foto, musik, amplop digital, dan bisa dibuatkan admin dengan 2 kali revisi. Tayang 12 bulan.",
  },
  {
    id: "rekabooth",
    nama: "Lengkap + RekaBooth",
    harga: 149000,
    utama: true,
    ringkas:
      "Semua isi Lengkap, photobooth ke Google Drive kamu, dan 3 kali revisi admin. Tayang 12 bulan.",
  },
];

// Urutan nilai mengikuti urutan PAKET. null berarti tidak termasuk.
export const FITUR_PAKET = [
  { nama: "Pilihan tema", nilai: ["Semua", "Semua", "Semua"] },
  {
    nama: "Link dengan nama tamu",
    nilai: ["100 tamu", "Tanpa batas", "Tanpa batas"],
  },
  { nama: "Konfirmasi hadir dan ucapan", nilai: ["Ya", "Ya", "Ya"] },
  { nama: "Galeri foto", nilai: ["3 foto", "20 foto", "20 foto"] },
  { nama: "Musik dan amplop digital", nilai: [null, "Ya", "Ya"] },
  {
    nama: "Edit sendiri",
    nilai: ["Ya", "Ya", "Ya"],
  },
  {
    nama: "Dibuatkan admin",
    nilai: [null, "Ya, 2 kali revisi", "Ya, 3 kali revisi"],
  },
  { nama: "Photobooth ke Google Drive", nilai: [null, null, "Ya"] },
  { nama: "Masa tayang", nilai: ["3 bulan", "12 bulan", "12 bulan"] },
];

export const rupiah = (angka) =>
  `Rp${String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
