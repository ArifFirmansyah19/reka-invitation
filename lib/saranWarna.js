// Saran warna busana untuk tamu, dihitung dari foto dekorasi atau dari warna
// temanya. Semuanya di browser, fotonya tidak dikirim ke mana pun. Hitungannya
// memakai OKLCH, ruang warna yang mengikuti mata manusia.
import { keHex, keOklch } from "./palet";

const RADIAN = Math.PI / 180;
const keLab = ({ L, C, H }) => [
  L,
  C * Math.cos(H * RADIAN),
  C * Math.sin(H * RADIAN),
];
const dariLab = ([L, a, b]) => ({
  L,
  C: Math.hypot(a, b),
  H: (Math.atan2(b, a) / RADIAN + 360) % 360,
});
const beda = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const jepit = (n, min, maks) => Math.min(maks, Math.max(min, n));
const NETRAL = 0.03;

// titik: daftar [L, a, b]. Hasilnya warna yang paling terasa, paling kuat dulu.
export function warnaMenonjol(titik) {
  // Pusat awalnya yang paling berjauhan, supaya hasilnya selalu sama
  const pusat = [titik[0]];
  while (pusat.length < 7) {
    let jauh = titik[0];
    let nilai = -1;
    for (const t of titik) {
      const d = Math.min(...pusat.map((p) => beda(p, t)));
      if (d > nilai) [nilai, jauh] = [d, t];
    }
    if (nilai < 0.04) break;
    pusat.push(jauh);
  }
  let isi = [];
  for (let putaran = 0; putaran < 12; putaran++) {
    isi = pusat.map(() => [0, 0, 0, 0]);
    for (const t of titik) {
      let ke = 0;
      for (let i = 1; i < pusat.length; i++)
        if (beda(pusat[i], t) < beda(pusat[ke], t)) ke = i;
      isi[ke][0] += t[0];
      isi[ke][1] += t[1];
      isi[ke][2] += t[2];
      isi[ke][3]++;
    }
    isi.forEach(([l, a, b, n], i) => {
      if (n) pusat[i] = [l / n, a / n, b / n];
    });
  }
  const hasil = [];
  pusat
    .map((p, i) => {
      const w = dariLab(p);
      const luas = isi[i][3] / titik.length;
      // Yang luas menang, tapi bunga kecil yang cerah tetap terbaca. Bayangan
      // dan cahaya lampu jarang jadi warna acaranya.
      const pinggir = w.L < 0.22 || w.L > 0.97 ? 0.35 : 1;
      return { p, w, luas, nilai: Math.sqrt(luas) * (0.3 + w.C * 7) * pinggir };
    })
    .filter((x) => x.luas > 0.012)
    .sort((a, b) => b.nilai - a.nilai)
    .forEach((x) => {
      if (hasil.length < 5 && hasil.every((h) => beda(h.p, x.p) > 0.09))
        hasil.push(x);
    });
  return hasil.map(({ w }) => keHex(w).toUpperCase());
}

function titikKanvas(gambar, w, h) {
  const skala = Math.min(1, 72 / Math.max(w, h));
  const lebar = Math.max(1, Math.round(w * skala));
  const tinggi = Math.max(1, Math.round(h * skala));
  const kanvas = document.createElement("canvas");
  kanvas.width = lebar;
  kanvas.height = tinggi;
  const ctx = kanvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(gambar, 0, 0, lebar, tinggi);
  const { data } = ctx.getImageData(0, 0, lebar, tinggi);
  const titik = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const hex = `#${[0, 1, 2].map((n) => data[i + n].toString(16).padStart(2, "0")).join("")}`;
    titik.push(keLab(keOklch(hex)));
  }
  return titik;
}

export const warnaKanvas = (kanvas) =>
  warnaMenonjol(titikKanvas(kanvas, kanvas.width, kanvas.height));

export async function bacaWarnaFoto(berkas) {
  if (!berkas.type.startsWith("image/"))
    throw new Error("File itu bukan foto. Pilih JPG, PNG, atau WebP.");
  let gambar;
  try {
    gambar = await createImageBitmap(berkas);
  } catch {
    throw new Error("Foto tidak bisa dibuka. Coba simpan ulang sebagai JPG.");
  }
  const hasil = titikKanvas(gambar, gambar.width, gambar.height);
  gambar.close();
  if (!hasil.length) throw new Error("Foto itu kosong. Coba foto lain.");
  return warnaMenonjol(hasil);
}

// Warna baju tidak sepekat bunga atau lampu, jadi dilembutkan
const kain = (L, C, H) =>
  keHex({
    L: jepit(L, 0.28, 0.95),
    C: jepit(C, 0, 0.125),
    H: (H + 360) % 360,
  }).toUpperCase();

const terangDulu = (warna) =>
  [...warna].sort((a, b) => keOklch(b).L - keOklch(a).L);

// dasar: satu warna atau lebih, yang paling penting di depan
export function saranWarna(dasar) {
  const semua = dasar.map(keOklch);
  const berwarna = semua.filter((w) => w.C >= NETRAL);
  // Acara serba putih, hitam, atau abu-abu: dipasangkan dengan warna tanah
  const netral = !berwarna.length;
  const utama = berwarna[0] ?? { L: 0.6, C: 0.05, H: 75 };
  const { H } = utama;
  const pekat = jepit(utama.C, 0.05, 0.115);
  const krem = kain(0.94, 0.028, 85);

  const senada = [];
  for (const w of semua) {
    const kode = kain(w.L, w.C, w.H);
    const lab = keLab(keOklch(kode));
    if (senada.every((s) => beda(keLab(keOklch(s)), lab) > 0.1))
      senada.push(kode);
  }
  // Fotonya hanya punya satu dua warna: ditambah tingkat terangnya
  for (const L of [0.92, 0.72, 0.45, 0.58]) {
    if (senada.length >= 4) break;
    const kode = kain(L, L > 0.85 ? 0.03 : pekat * 0.75, H);
    if (
      senada.every((s) => beda(keLab(keOklch(s)), keLab(keOklch(kode))) > 0.1)
    )
      senada.push(kode);
  }

  return [
    { nama: "Senada", warna: terangDulu(senada.slice(0, 4)) },
    {
      nama: "Muda ke tua",
      warna: [
        kain(0.92, pekat * 0.3, H),
        kain(0.79, pekat * 0.65, H),
        kain(0.63, pekat * 0.95, H),
        kain(0.42, pekat * 0.8, H),
      ],
    },
    {
      nama: "Berdampingan",
      warna: [
        krem,
        kain(0.8, pekat * 0.7, H + 38),
        kain(0.66, pekat * 0.9, H),
        kain(0.48, pekat * 0.85, H - 38),
      ],
    },
    {
      nama: "Kontras lembut",
      warna: netral
        ? [
            krem,
            kain(0.76, 0.055, 135),
            kain(0.62, 0.06, 45),
            kain(0.36, 0.06, 258),
          ]
        : [
            krem,
            kain(0.76, pekat * 0.7, H),
            kain(0.68, 0.06, H + 180),
            kain(0.4, 0.065, H + 180),
          ],
    },
  ];
}
