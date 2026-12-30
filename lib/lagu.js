// LAGU CADANGAN
// Hanya diputar kalau lagu pilihan tidak bisa diputar.
// Canon in D sudah menjadi milik umum dan rekamannya dibuat sendiri untuk Reka.
// Lagu lainnya karya asli untuk Reka. Jangan menambah lagu dari Spotify atau
// YouTube tanpa izin tertulis dari pemegang haknya.
export const LAGU = [
  { id: "canon", judul: "Canon in D", gaya: "Klasik, Pachelbel" },
  { id: "melati", judul: "Melati Pagi", gaya: "Nuansa gamelan" },
  { id: "disampingmu", judul: "Di Sampingmu", gaya: "Piano dan biola" },
  { id: "kembarmayang", judul: "Kembar Mayang", gaya: "Nuansa Jawa modern" },
  { id: "selamanya", judul: "Selamanya Kamu", gaya: "Pop romantis" },
  { id: "berdua", judul: "Berdua Saja", gaya: "Gitar akustik" },
  { id: "harimanis", judul: "Hari Paling Manis", gaya: "Pop ceria" },
];

// Menerima id lagu Reka, atau alamat file audio dari database
export const berkasLagu = (id) =>
  /^(https:\/)?\//.test(id) ? id : `/musik/${id}.mp3`;
export const cariLagu = (id) => LAGU.find((l) => l.id === id) ?? LAGU[0];
