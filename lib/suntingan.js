// Pilihan penyuntingan satu foto, tanpa menyentuh gambarnya. Disimpan bersama
// fotonya supaya bisa diatur lagi kapan saja dari foto aslinya.

export const RASIO = [
  ["bebas", "Bebas", null],
  ["asli", "Asli", null],
  ["9:16", "9:16", 9 / 16],
  ["3:4", "3:4", 3 / 4],
  ["4:5", "4:5", 4 / 5],
  ["1:1", "1:1", 1],
  ["4:3", "4:3", 4 / 3],
  ["16:9", "16:9", 16 / 9],
];
export const LATAR = [
  ["tidak", "Tanpa"],
  ["buram", "Foto buram"],
  ["warna", "Satu warna"],
  ["gradasi", "Gradasi"],
  ["fokus", "Buram sekeliling"],
];
export const BENTUK = [
  ["kotak", "Kotak"],
  ["tumpul", "Sudut tumpul"],
  ["lengkung", "Lengkung"],
  ["oval", "Oval"],
];
export const KERTAS = ["9:16", "3:4", "1:1"];
// terang, kontras, jenuh, dan hangat: -100 sampai 100
export const NADA = {
  asli: ["Asli", {}],
  cerah: ["Cerah", { terang: 14, kontras: 6, jenuh: 10 }],
  hangat: ["Hangat", { terang: 4, hangat: 34, jenuh: 6 }],
  sejuk: ["Sejuk", { terang: 4, hangat: -28 }],
  lembut: ["Lembut", { terang: 12, kontras: -20, jenuh: -14 }],
  pekat: ["Pekat", { kontras: 26, jenuh: 24, terang: -2 }],
  klasik: ["Klasik", { hangat: 26, jenuh: -42, kontras: -6, terang: 5 }],
  hitamputih: ["Hitam putih", { jenuh: -100, kontras: 10 }],
};
export const ATURAN = [
  ["terang", "Terang"],
  ["kontras", "Kontras"],
  ["jenuh", "Saturasi"],
  ["hangat", "Hangat"],
];

export const AWAL = {
  potong: { x: 0, y: 0, w: 1, h: 1 },
  putar: 0,
  balik: false,
  latar: "tidak",
  kertas: "9:16",
  warna: "#F3EEE7",
  kabur: 55,
  ukuran: 84,
  letak: 50,
  bentuk: "kotak",
  garis: false,
  titik: { x: 0.5, y: 0.45 },
  nada: "asli",
  terang: 0,
  kontras: 0,
  jenuh: 0,
  hangat: 0,
};

const jepit = (n, min, maks, bawaan) => {
  const x = Number(n);
  return Number.isFinite(x) ? Math.min(maks, Math.max(min, x)) : bawaan;
};
const salahSatu = (nilai, daftar, bawaan) =>
  daftar.includes(nilai) ? nilai : bawaan;
const bulat = (n) => Math.round(n * 1e4) / 1e4;

// Dibaca dari kiriman browser, jadi semuanya dibatasi. null kalau tidak ada.
export function rapikanSuntingan(e) {
  if (!e || typeof e !== "object") return null;
  const x = bulat(jepit(e.potong?.x, 0, 0.98, 0));
  const y = bulat(jepit(e.potong?.y, 0, 0.98, 0));
  const pecahan = (nama, min, maks) =>
    Math.round(jepit(e[nama], min, maks, AWAL[nama]));
  return {
    potong: {
      x,
      y,
      w: bulat(jepit(e.potong?.w, 0.02, 1 - x, 1 - x)),
      h: bulat(jepit(e.potong?.h, 0.02, 1 - y, 1 - y)),
    },
    putar: pecahan("putar", 0, 3),
    balik: e.balik === true,
    latar: salahSatu(
      e.latar,
      LATAR.map(([id]) => id),
      AWAL.latar,
    ),
    kertas: salahSatu(e.kertas, KERTAS, AWAL.kertas),
    warna: /^#[0-9a-f]{6}$/i.test(e.warna) ? e.warna : AWAL.warna,
    kabur: pecahan("kabur", 5, 100),
    ukuran: pecahan("ukuran", 40, 100),
    letak: pecahan("letak", 0, 100),
    bentuk: salahSatu(
      e.bentuk,
      BENTUK.map(([id]) => id),
      AWAL.bentuk,
    ),
    garis: e.garis === true,
    titik: {
      x: bulat(jepit(e.titik?.x, 0, 1, AWAL.titik.x)),
      y: bulat(jepit(e.titik?.y, 0, 1, AWAL.titik.y)),
    },
    nada: Object.hasOwn(NADA, e.nada ?? "") ? e.nada : AWAL.nada,
    ...Object.fromEntries(ATURAN.map(([id]) => [id, pecahan(id, -100, 100)])),
  };
}

export const tanpaSuntingan = (e) =>
  JSON.stringify([
    e.potong,
    e.putar,
    e.balik,
    e.latar,
    e.nada,
    ...ATURAN.map(([id]) => e[id]),
  ]) ===
  JSON.stringify([
    AWAL.potong,
    0,
    false,
    "tidak",
    "asli",
    ...ATURAN.map(() => 0),
  ]);

/* Kotak potong, dalam bagian 0 sampai 1 dari lebar dan tinggi fotonya. k:
   lebar dibagi tinggi dalam ukuran itu, atau null kalau bebas. */
const KECIL = 0.08;
const antara = (n, min, maks) => Math.min(maks, Math.max(min, n));

// Kotak terbesar dengan rasio itu, di sekitar kotak yang sekarang
export function pasRasio({ x, y, w, h }, k) {
  const tinggi = Math.min(1, 1 / k);
  const lebar = tinggi * k;
  return {
    x: antara(x + w / 2 - lebar / 2, 0, 1 - lebar),
    y: antara(y + h / 2 - tinggi / 2, 0, 1 - tinggi),
    w: lebar,
    h: tinggi,
  };
}

// arah: "geser", sisi (n e s w), atau sudut (ne nw se sw)
export function geserKotak(awal, arah, dx, dy, k = null) {
  if (arah === "geser")
    return {
      ...awal,
      x: antara(awal.x + dx, 0, 1 - awal.w),
      y: antara(awal.y + dy, 0, 1 - awal.h),
    };
  const ada = (s) => arah.includes(s);
  let kiri = awal.x;
  let atas = awal.y;
  let kanan = awal.x + awal.w;
  let bawah = awal.y + awal.h;
  if (ada("w")) kiri = antara(kiri + dx, 0, kanan - KECIL);
  if (ada("e")) kanan = antara(kanan + dx, kiri + KECIL, 1);
  if (ada("n")) atas = antara(atas + dy, 0, bawah - KECIL);
  if (ada("s")) bawah = antara(bawah + dy, atas + KECIL, 1);
  if (!k) return { x: kiri, y: atas, w: kanan - kiri, h: bawah - atas };

  // Sisi yang tidak ditarik tetap di tempatnya, sisanya mengikuti rasionya
  const cx = (awal.x + awal.x + awal.w) / 2;
  const cy = (awal.y + awal.y + awal.h) / 2;
  const mendatar = ada("w") || ada("e");
  const tegak = ada("n") || ada("s");
  const ruangW = ada("w")
    ? kanan
    : ada("e")
      ? 1 - kiri
      : 2 * Math.min(cx, 1 - cx);
  const ruangH = ada("n")
    ? bawah
    : ada("s")
      ? 1 - atas
      : 2 * Math.min(cy, 1 - cy);
  let w = kanan - kiri;
  if (mendatar && tegak) w = Math.max(w, (bawah - atas) * k);
  else if (tegak) w = (bawah - atas) * k;
  w = Math.min(w, ruangW, ruangH * k);
  const h = w / k;
  return {
    x: ada("w") ? kanan - w : ada("e") ? kiri : cx - w / 2,
    y: ada("n") ? bawah - h : ada("s") ? atas : cy - h / 2,
    w,
    h,
  };
}
