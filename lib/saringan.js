// Filter foto RekaBooth. Pratinjaunya memakai filter CSS, sedangkan foto
// jadinya dihitung sendiri dengan rumus yang sama, karena filter di canvas
// belum ada di semua iPhone.
export const SARINGAN = [
  { id: "asli", nama: "Asli", langkah: [] },
  {
    id: "hangat",
    nama: "Hangat",
    langkah: [
      ["sepia", 0.28],
      ["saturate", 1.2],
      ["brightness", 1.04],
    ],
  },
  {
    id: "lembut",
    nama: "Lembut",
    langkah: [
      ["brightness", 1.1],
      ["contrast", 0.88],
      ["saturate", 0.92],
    ],
  },
  {
    id: "film",
    nama: "Film",
    langkah: [
      ["contrast", 1.12],
      ["saturate", 0.7],
      ["sepia", 0.16],
    ],
  },
  {
    id: "hitamputih",
    nama: "Hitam putih",
    langkah: [
      ["saturate", 0],
      ["contrast", 1.12],
    ],
  },
];

const cari = (id) => SARINGAN.find((s) => s.id === id) ?? SARINGAN[0];

export const cssSaringan = (id) =>
  cari(id)
    .langkah.map(([nama, n]) => `${nama}(${n})`)
    .join(" ") || undefined;

// Tiap langkah jadi matriks 3x4: tiga warna dan satu geseran (0 sampai 1)
const MATRIKS = {
  brightness: (n) => [
    [n, 0, 0, 0],
    [0, n, 0, 0],
    [0, 0, n, 0],
  ],
  contrast: (n) => [
    [n, 0, 0, (1 - n) / 2],
    [0, n, 0, (1 - n) / 2],
    [0, 0, n, (1 - n) / 2],
  ],
  saturate: (n) => [
    [0.213 + 0.787 * n, 0.715 - 0.715 * n, 0.072 - 0.072 * n, 0],
    [0.213 - 0.213 * n, 0.715 + 0.285 * n, 0.072 - 0.072 * n, 0],
    [0.213 - 0.213 * n, 0.715 - 0.715 * n, 0.072 + 0.928 * n, 0],
  ],
  sepia: (n) => {
    const s = 1 - n;
    return [
      [0.393 + 0.607 * s, 0.769 - 0.769 * s, 0.189 - 0.189 * s, 0],
      [0.349 - 0.349 * s, 0.686 + 0.314 * s, 0.168 - 0.168 * s, 0],
      [0.272 - 0.272 * s, 0.534 - 0.534 * s, 0.131 + 0.869 * s, 0],
    ];
  },
};

const gabung = (b, a) =>
  b.map((baris) =>
    [0, 1, 2, 3].map(
      (k) =>
        baris[0] * a[0][k] +
        baris[1] * a[1][k] +
        baris[2] * a[2][k] +
        (k === 3 ? baris[3] : 0),
    ),
  );

// Mengembalikan canvas baru. Canvas aslinya tidak diubah, jadi filternya masih
// bisa diganti sesudah dijepret.
export function saring(foto, id) {
  const { langkah } = cari(id);
  if (!langkah.length) return foto;
  const m = langkah
    .map(([nama, n]) => MATRIKS[nama](n))
    .reduce((a, b) => gabung(b, a));
  const [[a, b, c, x], [d, e, f, y], [g, h, i, z]] = m.map(
    ([p, q, r, geser]) => [p, q, r, geser * 255],
  );
  const kanvas = document.createElement("canvas");
  kanvas.width = foto.width;
  kanvas.height = foto.height;
  kanvas.tegak = foto.tegak;
  const ctx = kanvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(foto, 0, 0);
  const data = ctx.getImageData(0, 0, foto.width, foto.height);
  const p = data.data;
  for (let n = 0; n < p.length; n += 4) {
    const [r, s, t] = [p[n], p[n + 1], p[n + 2]];
    p[n] = a * r + b * s + c * t + x;
    p[n + 1] = d * r + e * s + f * t + y;
    p[n + 2] = g * r + h * s + i * t + z;
  }
  ctx.putImageData(data, 0, 0);
  return kanvas;
}
