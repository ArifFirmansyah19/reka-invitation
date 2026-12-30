import { buatQr } from "./qr";
import { muatGambar, muatHuruf } from "./strip";

// Poster A5 siap cetak (300 titik per inci). Perbandingan sisinya sama dengan
// A4 dan A6, jadi satu gambar bisa dicetak di ketiga ukuran itu.
const [L, T] = [1748, 2480];

function qrKeKanvas(ctx, teks, x, y, sisi) {
  const m = buatQr(teks);
  const tepi = 4;
  const kotak = Math.floor(sisi / (m.length + tepi * 2));
  const besar = kotak * (m.length + tepi * 2);
  const [ax, ay] = [
    Math.round(x + (sisi - besar) / 2),
    Math.round(y + (sisi - besar) / 2),
  ];
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(ax, ay, besar, besar);
  ctx.fillStyle = "#000000";
  m.forEach((b, j) =>
    b.forEach((g, i) => {
      if (g)
        ctx.fillRect(
          ax + (i + tepi) * kotak,
          ay + (j + tepi) * kotak,
          kotak,
          kotak,
        );
    }),
  );
}

const keBlob = (kanvas) =>
  new Promise((selesai, gagal) =>
    kanvas.toBlob(
      (b) => (b ? selesai(b) : gagal(new Error("Gambar belum jadi."))),
      "image/png",
    ),
  );

export function gambarQr(teks) {
  const kanvas = document.createElement("canvas");
  kanvas.width = kanvas.height = 1200;
  const ctx = kanvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1200, 1200);
  qrKeKanvas(ctx, teks, 0, 0, 1200);
  return keBlob(kanvas);
}

// Poster GaleryManten tidak punya bingkai, jadi warnanya ditentukan di sini
export const DESAIN_GALERI = {
  latar: "#E4F5E7",
  tinta: "#015D2D",
  font: "var(--font-gloock), serif",
};
const TULISAN = {
  booth: [
    "RekaBooth",
    "Foto bareng dari HP kamu sendiri",
    "Scan, tulis nama, lalu jepret",
  ],
  galeri: [
    "Kirim fotomu",
    "Bantu kami mengumpulkan momen hari ini",
    "Scan, pilih foto, lalu kirim",
  ],
};

// bahan: { jenis, tautan, latar, tinta, nama, tanggal, huruf: { nama, isi }, stiker }
export async function gambarPoster({
  tautan,
  latar,
  tinta,
  nama,
  tanggal,
  huruf,
  stiker,
  jenis = "booth",
}) {
  const [judul, sub, ajak] = TULISAN[jenis];
  const kanvas = document.createElement("canvas");
  kanvas.width = L;
  kanvas.height = T;
  const ctx = kanvas.getContext("2d");
  const tebal = (u) => `800 ${u}px ${huruf.isi}`;
  await Promise.all([
    muatHuruf("800 80px", huruf.isi, judul),
    muatHuruf("80px", huruf.nama, nama),
  ]);
  // Tulisan utama selalu hitam supaya terbaca di warna latar apa pun
  const hitam = "#1F1B1D";
  ctx.fillStyle = latar;
  ctx.fillRect(0, 0, L, T);
  ctx.textAlign = "center";
  ctx.fillStyle = hitam;
  ctx.letterSpacing = "-12px";
  ctx.font = tebal(Math.min(236, 2150 / judul.length));
  ctx.fillText(judul, L / 2, 330, L - 200);
  ctx.letterSpacing = "0px";
  ctx.font = `600 66px ${huruf.isi}`;
  ctx.fillText(sub, L / 2, 450, L - 200);

  const sisi = 1180;
  const x = (L - sisi) / 2;
  const y = 550;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(x, y, sisi, sisi, 60);
  ctx.fill();
  qrKeKanvas(ctx, tautan, x + 20, y + 20, sisi - 40);
  if (stiker)
    for (const [sx, sy, putar] of [
      [x + 6, y + 10, -14],
      [x + sisi - 6, y + sisi - 10, 14],
    ]) {
      const g = await muatGambar(stiker);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((putar * Math.PI) / 180);
      ctx.drawImage(g, -110, -110, 220, 220);
      ctx.restore();
    }

  ctx.fillStyle = hitam;
  ctx.font = tebal(74);
  ctx.fillText(ajak, L / 2, 1900, L - 200);
  ctx.font = `500 52px ${huruf.isi}`;
  ctx.fillText(
    "Buka kamera HP dan arahkan ke kode di atas",
    L / 2,
    1985,
    L - 200,
  );

  const ukuran = Math.min(170, (L - 300) / (nama.length * 0.5));
  ctx.fillStyle = tinta;
  ctx.font = `${ukuran}px ${huruf.nama}`;
  ctx.fillText(nama, L / 2, 2215, L - 200);
  ctx.fillStyle = hitam;
  ctx.font = `700 54px ${huruf.isi}`;
  ctx.fillText(tanggal, L / 2, 2325);
  return keBlob(kanvas);
}
