// MUSIK TANPA VIDEO
// Lagu berlisensi yang filenya kamu taruh sendiri di public/musik. Begitu diisi,
// kelompok "Musik tanpa video" muncul di pilihan lagu. Kelompoknya tersembunyi
// selama daftar ini kosong. Isi hanya lagu yang izinnya membolehkan pemakaian
// komersial, dan simpan bukti lisensinya.
//
// id      : nama file tanpa .mp3, huruf kecil tanpa spasi
// sumber  : link halaman lagunya
// lisensi : nama lisensi dan tanggal unduh
// kredit  : teks yang wajib ditampilkan, kosongkan kalau tidak wajib
//
// Contoh:
// {
//   id: "piano-senja",
//   judul: "Piano Senja",
//   gaya: "Piano romantis",
//   sumber: "https://...",
//   lisensi: "Nama lisensi, diunduh 23 Desember 2026",
//   kredit: "",
// },
export const MUSIK_SENDIRI = [];

// LAGU CADANGAN
// Hanya diputar kalau lagu pilihan tidak bisa diputar.
// Canon in D sudah menjadi milik umum dan rekamannya dibuat sendiri untuk Reka.
// Lagu lainnya karya asli untuk Reka. Jangan menambah lagu dari Spotify atau
// YouTube tanpa izin tertulis dari pemegang haknya.
export const LAGU = [
  { id: "canon", judul: "Canon in D", gaya: "Klasik, Pachelbel" },
  { id: "melati", judul: "Melati Pagi", gaya: "Nuansa gamelan" },
  { id: "disampingmu", judul: "Di Sampingmu", gaya: "Piano dan biola" },
  { id: "selamanya", judul: "Selamanya Kamu", gaya: "Pop romantis" },
  { id: "berdua", judul: "Berdua Saja", gaya: "Gitar akustik" },
  { id: "harimanis", judul: "Hari Paling Manis", gaya: "Pop ceria" },
];

export const berkasLagu = (id) => `/musik/${id}.mp3`;
export const cariLagu = (id) =>
  [...MUSIK_SENDIRI, ...LAGU].find((l) => l.id === id) ?? LAGU[0];
