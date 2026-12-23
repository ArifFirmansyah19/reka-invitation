import { LEBAR, isiTulisan, letakFoto } from "./susunan";

// Menggambar strip RekaBooth menjadi satu foto JPG. Ukuran dan letaknya sama
// dengan components/landing/StripBooth.jsx, yaitu lebar 310, lalu diperbesar.

const SKALA = 4;
const JARAK = 14;

// Menunggu huruf siap sebelum digambar. Yang ditunggu hanya huruf utamanya,
// karena huruf cadangannya (Arial) tidak ada di Android dan pasti gagal dimuat.
// Kalau huruf utamanya juga gagal, gambarnya tetap jadi dengan huruf lain.
export function muatHuruf(ukuran, keluarga, teks) {
  const utama = keluarga.split(",")[0];
  return Promise.race([
    document.fonts.load(`${ukuran} ${utama}`, teks).catch(() => {}),
    new Promise((lewat) => setTimeout(lewat, 8000)),
  ]);
}

export const muatGambar = (alamat) =>
  new Promise((selesai, gagal) => {
    const g = new Image();
    g.crossOrigin = "anonymous";
    g.onload = () => selesai(g);
    g.onerror = () => gagal(new Error("Gambar bingkai belum bisa dibuka."));
    g.src = alamat;
  });

function penuhi(ctx, gambar, x, y, l, t) {
  const skala = Math.max(l / gambar.width, t / gambar.height);
  const [pl, pt] = [l / skala, t / skala];
  ctx.drawImage(
    gambar,
    (gambar.width - pl) / 2,
    (gambar.height - pt) / 2,
    pl,
    pt,
    x,
    y,
    l,
    t,
  );
}

async function gambarKertas(ctx, bingkai, tinggi) {
  const alamat = /url\("(.+?)"\)/.exec(bingkai.kertas)?.[1];
  ctx.fillStyle = /#[0-9a-f]{6}\s*$/i.exec(bingkai.kertas)?.[0] ?? "#FFFFFF";
  ctx.fillRect(0, 0, LEBAR, tinggi);
  if (alamat) penuhi(ctx, await muatGambar(alamat), 0, 0, LEBAR, tinggi);
  if (bingkai.desain === "ceri") {
    ctx.fillStyle = "rgba(227,18,47,.38)";
    for (let x = 0; x < LEBAR; x += 32) ctx.fillRect(x, 0, 16, tinggi);
    for (let y = tinggi - 16; y > -16; y -= 32) ctx.fillRect(0, y, LEBAR, 16);
  }
  if (bingkai.berlubang) {
    ctx.fillStyle = "#FFFFFF";
    for (let y = 9; y < tinggi; y += 28)
      for (const x of [8, LEBAR - 22]) ctx.fillRect(x, y, 14, 12);
  }
}

// Filter bawaan canvas belum ada di semua iPhone, jadi dihitung sendiri
function hitamPutih(foto) {
  const kanvas = document.createElement("canvas");
  kanvas.width = foto.width;
  kanvas.height = foto.height;
  const ctx = kanvas.getContext("2d");
  ctx.drawImage(foto, 0, 0);
  const data = ctx.getImageData(0, 0, foto.width, foto.height);
  const p = data.data;
  for (let i = 0; i < p.length; i += 4) {
    const abu = 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2];
    p[i] = p[i + 1] = p[i + 2] = (abu - 128) * 1.1 + 128;
  }
  ctx.putImageData(data, 0, 0);
  return kanvas;
}

const keJpg = async (kanvas) => {
  const hasil = await new Promise((selesai) =>
    kanvas.toBlob(selesai, "image/jpeg", 0.92),
  );
  if (!hasil) throw new Error("Foto belum jadi. Coba jepret lagi.");
  return hasil;
};

// Bingkai bergambar. hurufTeks: nama font yang sudah jadi, urut sesuai tulisan.
async function stripTetap({ bingkai, foto, judul, tanggal, hurufTeks }) {
  const { tetap } = bingkai;
  const tulisan = isiTulisan(bingkai, { judul, tanggal });
  const [kertas, hiasan] = await Promise.all([
    muatGambar(/url\("(.+?)"\)/.exec(bingkai.kertas)[1]),
    muatGambar(bingkai.hiasan),
    ...tulisan.map((t, i) =>
      muatHuruf(
        `${t.huruf === "bodoni" ? "italic " : ""}${t.tebal} ${t.ukuran}px`,
        hurufTeks[i],
        t.isi || "a",
      ),
    ),
  ]);
  const kanvas = document.createElement("canvas");
  kanvas.width = LEBAR * SKALA;
  kanvas.height = tetap.tinggi * SKALA;
  const ctx = kanvas.getContext("2d");
  ctx.scale(SKALA, SKALA);
  ctx.drawImage(kertas, 0, 0, LEBAR, tetap.tinggi);
  letakFoto(tetap).forEach(({ x, y, l, t, putar = 0, dari }, i) => {
    if (tetap.garis) {
      const g = tetap.garis.tebal;
      ctx.fillStyle = tetap.garis.warna;
      ctx.beginPath();
      ctx.roundRect(x - g, y - g, l + g * 2, t + g * 2, tetap.sudut);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x + l / 2, y + t / 2);
    ctx.rotate((putar * Math.PI) / 180);
    ctx.translate(-x - l / 2, -y - t / 2);
    ctx.beginPath();
    ctx.roundRect(x, y, l, t, tetap.sudut);
    ctx.clip();
    const f = foto[(dari ?? i) % foto.length];
    penuhi(ctx, tetap.abu ? hitamPutih(f) : f, x, y, l, t);
    ctx.restore();
  });
  ctx.drawImage(hiasan, 0, 0, LEBAR, tetap.tinggi);
  ctx.textBaseline = "middle";
  tulisan.forEach((t, i) => {
    ctx.textAlign = t.rata ?? "center";
    ctx.font = `${t.huruf === "bodoni" ? "italic " : ""}${t.tebal} ${t.ukuran}px ${hurufTeks[i]}`;
    ctx.fillStyle = t.warna ?? bingkai.tinta;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(((t.putar ?? 0) * Math.PI) / 180);
    ctx.fillText(t.isi, 0, 0, t.lebar);
    ctx.restore();
  });
  return keJpg(kanvas);
}

// foto: tiga canvas 4:3. huruf: { nama, isi } berisi nama font yang sudah jadi.
// stiker: gambar atau null. Hasilnya Blob JPG.
export async function buatStrip({
  bingkai,
  foto,
  judul,
  tanggal,
  huruf,
  stiker,
  hurufTeks,
}) {
  if (bingkai.tetap)
    return stripTetap({ bingkai, foto, judul, tanggal, hurufTeks });
  judul = bingkai.ubah?.[0] ?? judul;
  tanggal = bingkai.ubah?.[1] ?? tanggal;
  const tepi = bingkai.berlubang ? 32 : 20;
  const lebarFoto = LEBAR - tepi * 2;
  const tinggiFoto = lebarFoto * 0.75;
  const ukuran = Math.min(bingkai.ukuran, 480 / (judul.length || 1));
  const hurufJudul = `${ukuran}px ${huruf.nama}`;
  const hurufTanggal = `700 15px ${huruf.isi}`;
  await Promise.all([
    muatHuruf(`${ukuran}px`, huruf.nama, judul || "a"),
    muatHuruf("700 15px", huruf.isi, tanggal || judul || "a"),
  ]);
  const atasJudul = 20 + tinggiFoto * 3 + JARAK * 2 + 26;
  const kotakJudul = ukuran * 1.2 + 8;
  const tinggi = Math.round(atasJudul + kotakJudul + (tanggal ? 26 : 0) + 26);

  const kanvas = document.createElement("canvas");
  kanvas.width = LEBAR * SKALA;
  kanvas.height = tinggi * SKALA;
  const ctx = kanvas.getContext("2d");
  ctx.scale(SKALA, SKALA);
  await gambarKertas(ctx, bingkai, tinggi);

  const sudut = bingkai.sudut.split(" ").map(parseFloat);
  const letak = foto.map((_, i) => 20 + i * (tinggiFoto + JARAK));
  foto.forEach((f, i) => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(tepi, letak[i], lebarFoto, tinggiFoto, sudut);
    ctx.clip();
    penuhi(
      ctx,
      bingkai.filter ? hitamPutih(f) : f,
      tepi,
      letak[i],
      lebarFoto,
      tinggiFoto,
    );
    ctx.restore();
  });
  if (stiker)
    letak.forEach((y, i) => {
      ctx.save();
      ctx.translate(
        i % 2 ? tepi - 14 + 33 : LEBAR - tepi + 14 - 33,
        y + tinggiFoto + 16 - 33,
      );
      ctx.rotate(((i % 2 ? -12 : 12) * Math.PI) / 180);
      ctx.drawImage(stiker, -33, -33, 66, 66);
      ctx.restore();
    });

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tulis = (teks, font, y, t, sisi) => {
    ctx.font = font;
    if (bingkai.alasNama) {
      const l = ctx.measureText(teks).width + sisi * 2;
      ctx.fillStyle = bingkai.alasNama;
      ctx.fillRect((LEBAR - l) / 2, y, l, t);
    }
    ctx.fillStyle = bingkai.tinta;
    ctx.fillText(teks, LEBAR / 2, y + t / 2, LEBAR - 24);
  };
  if (judul) tulis(judul, hurufJudul, atasJudul, kotakJudul, 14);
  if (tanggal) tulis(tanggal, hurufTanggal, atasJudul + kotakJudul + 4, 22, 10);

  return keJpg(kanvas);
}

// Mengambil satu gambar 4:3 dari kamera. Kamera depan dibalik seperti cermin.
export function jepretVideo(video, cermin) {
  const kanvas = document.createElement("canvas");
  kanvas.width = 1080;
  kanvas.height = 810;
  const ctx = kanvas.getContext("2d");
  if (cermin) {
    ctx.translate(1080, 0);
    ctx.scale(-1, 1);
  }
  const { videoWidth: l, videoHeight: t } = video;
  const skala = Math.max(1080 / l, 810 / t);
  const [pl, pt] = [1080 / skala, 810 / skala];
  ctx.drawImage(video, (l - pl) / 2, (t - pt) / 2, pl, pt, 0, 0, 1080, 810);
  return kanvas;
}
