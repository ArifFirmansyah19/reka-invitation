// Kelas undangan. Tiap tema punya satu kelas, dan kelas itu yang menentukan
// harganya. Isi di sini hanya cadangan kalau database tidak menjawab, yang
// tampil diatur admin lewat menu Kelas (tabel paket).
export const PAKET = [
  {
    id: "basic",
    nama: "Basic",
    harga: 50000,
    ringkas:
      "Tema sederhana yang rapi. Link untuk 100 tamu dan 3 foto. Tayang 3 bulan.",
    batas_tamu: 100,
    batas_foto: 3,
    musik_amplop: true,
    dibuatkan_admin: false,
    revisi: 0,
    rekabooth: false,
    masa_aktif_bulan: 3,
    utama: false,
  },
  {
    id: "classic",
    nama: "Classic",
    harga: 75000,
    ringkas:
      "Tema dengan ornamen dan animasi ringan. Tamu tanpa batas dan 10 foto. Tayang 6 bulan.",
    batas_tamu: null,
    batas_foto: 10,
    musik_amplop: true,
    dibuatkan_admin: false,
    revisi: 0,
    rekabooth: false,
    masa_aktif_bulan: 6,
    utama: false,
  },
  {
    id: "premium",
    nama: "Premium",
    harga: 100000,
    ringkas:
      "Tema adat dengan pembuka khusus. 20 foto, bisa dibuatkan admin dengan 2 kali revisi. Tayang 12 bulan.",
    batas_tamu: null,
    batas_foto: 20,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 2,
    rekabooth: false,
    masa_aktif_bulan: 12,
    utama: true,
  },
  {
    id: "luxury",
    nama: "Luxury",
    harga: 149000,
    ringkas:
      "Tema paling lengkap dan paling banyak gerakannya. 30 foto, bisa dibuatkan admin dengan 3 kali revisi. Tayang 12 bulan.",
    batas_tamu: null,
    batas_foto: 30,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 3,
    rekabooth: false,
    masa_aktif_bulan: 12,
    utama: false,
  },
];

const ya = (nilai) => (nilai ? "Ya" : null);

// Baris tabel perbandingan. null berarti tidak termasuk.
const FITUR = [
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
  ["RekaBooth", (p) => (p.rekabooth ? "Termasuk" : "Bisa ditambah")],
  ["Masa tayang", (p) => `${p.masa_aktif_bulan} bulan`],
];

export const fiturPaket = (paket) =>
  FITUR.map(([nama, isi]) => ({ nama, nilai: paket.map(isi) }));

export const rupiah = (angka) =>
  `Rp${String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
