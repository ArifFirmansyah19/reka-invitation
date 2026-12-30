// Kelas undangan. Tiap tema punya satu kelas, dan kelas itu yang menentukan
// harganya. Isi di sini hanya cadangan kalau database tidak menjawab, yang
// tampil diatur admin lewat menu Kelas (tabel paket).
export const PAKET = [
  {
    id: "basic",
    nama: "Basic",
    harga: 49000,
    ringkas:
      "Tema sederhana yang rapi. Link untuk 100 tamu dan 8 foto. Edit sendiri atau dibuatkan admin dengan 3 kali revisi. Tayang 3 bulan.",
    batas_tamu: 100,
    batas_foto: 8,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 3,
    rekabooth: false,
    masa_aktif_bulan: 3,
    utama: false,
  },
  {
    id: "classic",
    nama: "Classic",
    harga: 75000,
    ringkas:
      "Tema dengan ornamen dan animasi ringan. Tamu tanpa batas dan 8 foto. Edit sendiri atau dibuatkan admin dengan 4 kali revisi. Tayang 3 bulan.",
    batas_tamu: null,
    batas_foto: 8,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 4,
    rekabooth: false,
    masa_aktif_bulan: 3,
    utama: false,
  },
  {
    id: "premium",
    nama: "Premium",
    harga: 99000,
    ringkas:
      "Tema adat dengan pembuka khusus. 12 foto. Edit sendiri atau dibuatkan admin dengan 7 kali revisi. Tayang 6 bulan.",
    batas_tamu: null,
    batas_foto: 12,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 7,
    rekabooth: false,
    masa_aktif_bulan: 6,
    utama: true,
  },
  {
    id: "luxury",
    nama: "Luxury",
    harga: 120000,
    ringkas:
      "Tema paling lengkap dan paling banyak gerakannya. 16 foto. Edit sendiri atau dibuatkan admin dengan 7 kali revisi. Tayang 6 bulan.",
    batas_tamu: null,
    batas_foto: 16,
    musik_amplop: true,
    dibuatkan_admin: true,
    revisi: 7,
    rekabooth: false,
    masa_aktif_bulan: 6,
    utama: false,
  },
];

const ya = (nilai) => (nilai ? "Ya" : null);

// Baris tabel perbandingan. null berarti tidak termasuk, "Ya" jadi centang.
// kata: lihat lib/bahasa.js. Bawaannya bahasa Indonesia.
const fitur = (kata) => [
  [
    kata("Link dengan nama tamu", "Links with guest names"),
    (p) =>
      p.batas_tamu
        ? kata(`${p.batas_tamu} tamu`, `${p.batas_tamu} guests`)
        : kata("Tanpa batas", "Unlimited"),
  ],
  [kata("Konfirmasi hadir dan ucapan", "RSVP and wishes"), () => "Ya"],
  [
    kata("Galeri foto", "Photo gallery"),
    (p) => kata(`${p.batas_foto} foto`, `${p.batas_foto} photos`),
  ],
  [
    kata("Musik dan amplop digital", "Music and digital gifts"),
    (p) => ya(p.musik_amplop),
  ],
  [
    kata("Edit sendiri", "Edit it yourself"),
    () => kata("Bebas sebelum tayang", "Freely, before going live"),
  ],
  [
    kata("Dibuatkan admin", "Made by our team"),
    (p) =>
      p.dibuatkan_admin && p.revisi
        ? kata(`Ya, ${p.revisi} kali revisi`, `Yes, ${p.revisi} revisions`)
        : ya(p.dibuatkan_admin),
  ],
  [
    "RekaBooth",
    (p) =>
      p.rekabooth
        ? kata("Termasuk", "Included")
        : kata("Bisa ditambah", "Add-on"),
  ],
  [
    kata("Masa tayang", "Time online"),
    (p) => kata(`${p.masa_aktif_bulan} bulan`, `${p.masa_aktif_bulan} months`),
  ],
];

export const fiturPaket = (paket, kata = (id) => id) =>
  fitur(kata).map(([nama, isi]) => ({ nama, nilai: paket.map(isi) }));

export const rupiah = (angka) =>
  `Rp${String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
