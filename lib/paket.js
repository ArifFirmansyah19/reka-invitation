// Paket cadangan, dipakai hanya kalau database tidak menjawab. Harga dan isi
// paket yang tampil di website diubah admin lewat menu Paket.
export const PAKET = [
  {
    id: "hemat",
    nama: "Hemat",
    harga: 49000,
    ringkas:
      "Semua tema, link untuk 100 tamu, konfirmasi hadir, ucapan, dan 3 foto. Tayang 3 bulan.",
    batas_tamu: 100,
    batas_foto: 3,
    musik_amplop: false,
    dibuatkan_admin: false,
    revisi: 0,
    rekabooth: false,
    masa_aktif_bulan: 3,
    utama: false,
  },
  {
    id: "lengkap",
    nama: "Lengkap",
    harga: 99000,
    ringkas:
      "Semua isi Hemat, tamu tanpa batas, 20 foto, musik, amplop digital, dan bisa dibuatkan admin dengan 2 kali revisi. Tayang 12 bulan.",
    batas_tamu: null,
    batas_foto: 20,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 2,
    rekabooth: false,
    masa_aktif_bulan: 12,
    utama: false,
  },
  {
    id: "rekabooth",
    nama: "Lengkap + RekaBooth",
    harga: 149000,
    ringkas:
      "Semua isi Lengkap, photobooth ke Google Drive kamu, dan 3 kali revisi admin. Tayang 12 bulan.",
    batas_tamu: null,
    batas_foto: 20,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 3,
    rekabooth: true,
    masa_aktif_bulan: 12,
    utama: true,
  },
];

const ya = (nilai) => (nilai ? "Ya" : null);

// Baris tabel perbandingan. null berarti tidak termasuk.
const FITUR = [
  ["Pilihan tema", () => "Semua"],
  [
    "Link dengan nama tamu",
    (p) => (p.batas_tamu ? `${p.batas_tamu} tamu` : "Tanpa batas"),
  ],
  ["Konfirmasi hadir dan ucapan", () => "Ya"],
  ["Galeri foto", (p) => `${p.batas_foto} foto`],
  ["Musik dan amplop digital", (p) => ya(p.musik_amplop)],
  ["Edit sendiri", () => "Ya"],
  [
    "Dibuatkan admin",
    (p) =>
      p.dibuatkan_admin && p.revisi
        ? `Ya, ${p.revisi} kali revisi`
        : ya(p.dibuatkan_admin),
  ],
  ["Photobooth ke Google Drive", (p) => ya(p.rekabooth)],
  ["Masa tayang", (p) => `${p.masa_aktif_bulan} bulan`],
];

export const fiturPaket = (paket) =>
  FITUR.map(([nama, isi]) => ({ nama, nilai: paket.map(isi) }));

export const rupiah = (angka) =>
  `Rp${String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
