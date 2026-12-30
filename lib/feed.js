import { BENTUK } from "@/components/landing/Logo";
import { muatGambar, muatHuruf } from "./strip";
import { uraiTanggal } from "./tanggal";

// Menggambar konten Instagram Reka di browser admin. atas dan bawah adalah
// ruang yang dibiarkan kosong. Di story ruangnya besar, karena tertutup nama
// akun dan kolom balasan Instagram. bawahFoto: tulisan di atas foto penuh boleh
// lebih turun, supaya tidak menutupi wajah.
export const UKURAN = {
  feed: { nama: "Feed", l: 1080, t: 1350, atas: 72, bawah: 84, bawahFoto: 84 },
  story: {
    nama: "Story",
    l: 1080,
    t: 1920,
    atas: 270,
    bawah: 350,
    bawahFoto: 170,
  },
};
export const GAYA = {
  klasik: "Klasik",
  tegas: "Tegas",
  bingkai: "Bingkai",
};
export const WARNA = {
  ceri: { nama: "Merah", latar: "#B80F3A", tinta: "#FFFFFF" },
  kuning: { nama: "Kuning", latar: "#FFC83F", tinta: "#1F1B1D" },
  hijau: { nama: "Hijau", latar: "#16321F", tinta: "#FFFFFF" },
};

const TEPI = 80;
const TINTA = "#1F1B1D";

// "2027-02-20" jadi "Februari 2027". Tanggal lengkapnya sengaja tidak dipakai.
export const bulanAcara = (iso) =>
  uraiTanggal(iso).pendek.split(" ").slice(1).join(" ");

function siapkanKanvas({ l, t }) {
  const kanvas = document.createElement("canvas");
  kanvas.width = l;
  kanvas.height = t;
  return [kanvas, kanvas.getContext("2d")];
}

// Memenuhi kotak tanpa gepeng. y: bagian foto yang diutamakan, 0 atas 100 bawah
function penuhi(ctx, foto, x, y, l, t, posisi) {
  const skala = Math.max(l / foto.width, t / foto.height);
  const [pl, pt] = [l / skala, t / skala];
  ctx.drawImage(
    foto,
    (foto.width - pl) / 2,
    ((foto.height - pt) * posisi) / 100,
    pl,
    pt,
    x,
    y,
    l,
    t,
  );
}

function gelapkan(ctx, l, dari, sampai, pekat) {
  const g = ctx.createLinearGradient(0, dari, 0, sampai);
  // Beberapa titik supaya peralihannya halus, tanpa garis batas
  [0, 0.08, 0.3, 0.62, 0.88, 1].forEach((n, i) =>
    g.addColorStop(i / 5, `rgba(22,12,15,${n * pekat})`),
  );
  ctx.fillStyle = g;
  ctx.fillRect(0, Math.min(dari, sampai), l, Math.abs(sampai - dari));
}

// Ukuran huruf terbesar yang masih muat
function pas(ctx, teks, ukuran, maks, buat) {
  ctx.font = buat(ukuran);
  const lebar = Math.max(...teks.map((t) => ctx.measureText(t).width));
  const hasil = lebar > maks ? (ukuran * maks) / lebar : ukuran;
  ctx.font = buat(hasil);
  return hasil;
}

// Lambang merah dan nama Reka. x adalah sisi kiri, atau tengah kalau diminta.
function logo(ctx, huruf, x, y, tinta, tengah, kotak = "#B80F3A") {
  const sisi = 68;
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `800 42px ${huruf.isi}`;
  ctx.letterSpacing = "-1.4px";
  const nama = "Reka Invitation";
  const lebar = sisi + 18 + ctx.measureText(nama).width;
  const kiri = tengah ? x - lebar / 2 : x;
  ctx.fillStyle = tinta;
  ctx.fillText(nama, kiri + sisi + 18, y + 49);
  ctx.translate(kiri, y);
  ctx.scale(sisi / 64, sisi / 64);
  ctx.beginPath();
  ctx.roundRect(0, 0, 64, 64, 14);
  ctx.fillStyle = kotak;
  ctx.fill();
  ctx.fillStyle = kotak === "#FFFFFF" ? "#B80F3A" : "#FFFFFF";
  ctx.fill(new Path2D(BENTUK), "evenodd");
  ctx.restore();
}

// Foto penuh dengan bagian gelap di belakang tulisan, lalu logonya. Hasilnya
// garis paling bawah untuk tulisan.
function latarFoto(ctx, u, foto, d, huruf, tengah) {
  const x = tengah ? u.l / 2 : TEPI;
  const dasar = u.t - u.bawahFoto;
  const diAtas = d.logo === "atas";
  penuhi(ctx, foto, 0, 0, u.l, u.t, d.y);
  if (diAtas) gelapkan(ctx, u.l, u.atas + 330, 0, 0.62);
  gelapkan(ctx, u.l, dasar - (diAtas ? 780 : 880), u.t, 0.88);
  logo(ctx, huruf, x, diAtas ? u.atas : dasar - 60, "#FFFFFF", tengah);
  return diAtas ? dasar : dasar - 122;
}

const TATA = {
  // Nama bertulisan tangan di tengah bawah. Nama panjang jadi dua baris.
  klasik(ctx, u, foto, d, huruf) {
    const dasar = latarFoto(ctx, u, foto, d, huruf, true);
    const tangan = (n) => `${n}px ${huruf.tangan}`;
    let baris = [`${d.wanita} & ${d.pria}`];
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `600 36px ${huruf.isi}`;
    ctx.fillText(bulanAcara(d.tanggal), u.l / 2, dasar);
    let n = pas(ctx, baris, 150, u.l - TEPI * 2, tangan);
    if (n < 112) {
      baris = [d.wanita, `& ${d.pria}`];
      n = pas(ctx, baris, 132, u.l - TEPI * 2, tangan);
    }
    ctx.wordSpacing = `${-n * 0.12}px`;
    baris.forEach((b, i) =>
      ctx.fillText(b, u.l / 2, dasar - 88 - (baris.length - 1 - i) * n * 0.98),
    );
    ctx.wordSpacing = "0px";
    ctx.font = `600 36px ${huruf.isi}`;
    ctx.fillText(
      "The wedding of",
      u.l / 2,
      dasar - 88 - (baris.length - 1) * n * 0.98 - n * 0.78 - 38,
    );
  },
  // Nama besar dua baris di kiri bawah
  tegas(ctx, u, foto, d, huruf) {
    const dasar = latarFoto(ctx, u, foto, d, huruf, false);
    const baris = [d.wanita, `& ${d.pria}`];
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `600 38px ${huruf.isi}`;
    ctx.fillText(`Menikah, ${bulanAcara(d.tanggal)}`, TEPI, dasar);
    ctx.letterSpacing = "-7px";
    const n = pas(
      ctx,
      baris,
      156,
      u.l - TEPI * 2,
      (x) => `800 ${x}px ${huruf.isi}`,
    );
    ctx.fillText(baris[1], TEPI - 6, dasar - 88);
    ctx.fillText(baris[0], TEPI - 6, dasar - 88 - n * 0.98);
    ctx.letterSpacing = "0px";
  },
  // Foto di atas kertas putih, namanya di bawah foto
  bingkai(ctx, u, foto, d, huruf) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, u.l, u.t);
    const story = u.t > 1500;
    const dasar = u.t - u.bawah;
    const atas = story ? u.atas : 56;
    const tepi = 56;
    penuhi(ctx, foto, tepi, atas, u.l - tepi * 2, dasar - 250 - atas, d.y);
    ctx.textAlign = "left";
    ctx.fillStyle = TINTA;
    pas(
      ctx,
      [`${d.wanita} & ${d.pria}`],
      104,
      u.l - tepi * 2,
      (n) => `${n}px ${huruf.serif}`,
    );
    ctx.fillText(`${d.wanita} & ${d.pria}`, tepi, dasar - 122);
    ctx.font = `500 38px ${huruf.isi}`;
    ctx.fillText(bulanAcara(d.tanggal), tepi, dasar - 18);
    ctx.font = `800 42px ${huruf.isi}`;
    ctx.letterSpacing = "-1.4px";
    const lebar = 86 + ctx.measureText("Reka Invitation").width;
    ctx.letterSpacing = "0px";
    logo(ctx, huruf, u.l - tepi - lebar, dasar - 66, TINTA);
  },
};

const siapkanHuruf = (huruf, teks) =>
  Promise.all([
    muatHuruf("800 80px", huruf.isi, "Reka"),
    muatHuruf("600 40px", huruf.isi, "Reka"),
    ...(teks
      ? [
          muatHuruf("80px", huruf.tangan, teks),
          muatHuruf("80px", huruf.serif, teks),
        ]
      : []),
  ]);

// d: { ukuran, gaya, logo: atas | bawah, foto, y, wanita, pria, tanggal }
export async function gambarPasangan(d, huruf) {
  const [foto] = await Promise.all([
    muatGambar(d.foto),
    siapkanHuruf(huruf, `${d.wanita} & ${d.pria}`),
  ]);
  const u = UKURAN[d.ukuran];
  const [kanvas, ctx] = siapkanKanvas(u);
  TATA[d.gaya](ctx, u, foto, d, huruf);
  return kanvas;
}

const BINTANG =
  "M12 1.8l3.15 6.4 7.05 1.02-5.1 4.97 1.2 7.01L12 17.9l-6.3 3.3 1.2-7.01-5.1-4.97 7.05-1.02z";

function bagiBaris(ctx, teks, maks) {
  const hasil = [];
  for (const alinea of teks.split(/\n+/)) {
    let baris = "";
    for (const kata of alinea.trim().split(/\s+/)) {
      const coba = baris ? `${baris} ${kata}` : kata;
      if (baris && ctx.measureText(coba).width > maks) {
        hasil.push(baris);
        baris = kata;
      } else baris = coba;
    }
    if (baris) hasil.push(baris);
  }
  return hasil;
}

function deretBintang(ctx, jumlah, x, y, sisi) {
  const bentuk = new Path2D(BINTANG);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(x + i * sisi * 1.14, y);
    ctx.scale(sisi / 24, sisi / 24);
    ctx.fillStyle = i < jumlah ? "#FFC83F" : "rgba(255,255,255,.35)";
    ctx.fill(bentuk);
    ctx.restore();
  }
}

// Foto pelanggan penuh, lalu bintang, cerita, dan namanya di bawah. Logo Reka
// di atas. d: { ukuran, foto, y, rating, teks, nama, instagram }
export async function gambarCerita(d, huruf) {
  const [foto] = await Promise.all([
    d.foto ? muatGambar(d.foto) : null,
    siapkanHuruf(huruf),
  ]);
  const u = UKURAN[d.ukuran];
  const [kanvas, ctx] = siapkanKanvas(u);
  const l = u.l - TEPI * 2;
  const dasar = u.t - (foto ? u.bawahFoto : u.bawah);
  ctx.textAlign = "left";
  let n = 68;
  let baris;
  do {
    n -= 2;
    ctx.font = `700 ${n}px ${huruf.isi}`;
    ctx.letterSpacing = `${-n * 0.025}px`;
    baris = bagiBaris(ctx, `“${d.teks.trim()}”`, l);
  } while (n > 34 && baris.length * n * 1.26 > 400);
  const akhir = dasar - 84;
  // Dibulatkan supaya batas bagian gelapnya tidak terlihat sebagai garis
  const awal = Math.round(akhir - (baris.length - 1) * n * 1.26);
  const yBintang = awal - n - 88;
  if (foto) {
    penuhi(ctx, foto, 0, 0, u.l, u.t, d.y ?? 30);
    gelapkan(ctx, u.l, u.atas + 270, 0, 0.55);
    gelapkan(ctx, u.l, yBintang - 330, awal, 0.8);
    ctx.fillStyle = "rgba(22,12,15,.8)";
    ctx.fillRect(0, awal, u.l, u.t - awal);
  } else {
    ctx.fillStyle = "#84253D";
    ctx.fillRect(0, 0, u.l, u.t);
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${n}px ${huruf.isi}`;
  ctx.letterSpacing = `${-n * 0.025}px`;
  baris.forEach((b, i) => ctx.fillText(b, TEPI, awal + i * n * 1.26, l));
  ctx.letterSpacing = "0px";
  if (d.rating) deretBintang(ctx, d.rating, TEPI, yBintang, 60);
  const akun = d.instagram ? `@${d.instagram}` : "";
  ctx.font = `600 34px ${huruf.isi}`;
  const lebarAkun = akun ? ctx.measureText(akun).width + 40 : 0;
  ctx.textAlign = "right";
  ctx.fillText(akun, u.l - TEPI, dasar);
  ctx.textAlign = "left";
  pas(ctx, [d.nama], 42, l - lebarAkun, (x) => `800 ${x}px ${huruf.isi}`);
  ctx.fillText(d.nama, TEPI, dasar);
  logo(ctx, huruf, TEPI, u.atas, "#FFFFFF", false);
  return kanvas;
}

function kartuChat(ctx, d, foto, kiri, atas, l, t) {
  const buang = (foto.height * d.potongAtas) / 100;
  const tinggi = foto.height - buang - (foto.height * d.potongBawah) / 100;
  const skala = Math.min(l / foto.width, t / tinggi);
  const [kl, kt] = [foto.width * skala, tinggi * skala];
  const [x, y] = [kiri + (l - kl) / 2, atas + (t - kt) / 2];
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.28)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(x, y, kl, kt, 36);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, kl, kt, 36);
  ctx.clip();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(foto, 0, buang, foto.width, tinggi, x, y, kl, kt);
  ctx.restore();
}

function kartuKutipan(ctx, d, huruf, kiri, atas, l, t) {
  const teks = `“${d.teks.trim()}”`;
  const ruangNama = d.nama ? 130 : 0;
  let n = 92;
  let baris;
  do {
    n -= 4;
    ctx.font = `700 ${n}px ${huruf.isi}`;
    ctx.letterSpacing = `${-n * 0.03}px`;
    baris = bagiBaris(ctx, teks, l);
  } while (n > 32 && baris.length * n * 1.22 > t - ruangNama);
  const tinggi = baris.length * n * 1.22 + ruangNama;
  const mulai = atas + Math.max(0, (t - tinggi) / 2);
  baris.forEach((b, i) => ctx.fillText(b, kiri, mulai + n + i * n * 1.22, l));
  ctx.letterSpacing = "0px";
  if (!d.nama) return;
  ctx.font = `600 42px ${huruf.isi}`;
  ctx.fillText(d.nama, kiri, mulai + tinggi - 12, l);
}

// d: { ukuran, warna, jenis: chat | kutipan, foto, potongAtas, potongBawah,
// teks, nama, instagram }
export async function gambarTestimoni(d, huruf) {
  const [foto] = await Promise.all([
    d.jenis === "chat" && d.foto ? muatGambar(d.foto) : null,
    siapkanHuruf(huruf),
  ]);
  const u = UKURAN[d.ukuran];
  const w = WARNA[d.warna];
  const [kanvas, ctx] = siapkanKanvas(u);
  ctx.fillStyle = w.latar;
  ctx.fillRect(0, 0, u.l, u.t);
  ctx.fillStyle = w.tinta;
  ctx.textAlign = "left";
  ctx.font = `800 112px ${huruf.isi}`;
  ctx.letterSpacing = "-5px";
  ctx.fillText("Kata mereka", TEPI - 5, u.atas + 96);
  ctx.letterSpacing = "0px";
  const atas = u.atas + 170;
  const bawah = u.t - u.bawah - 68 - 56;
  const l = u.l - TEPI * 2;
  if (foto) kartuChat(ctx, d, foto, TEPI, atas, l, bawah - atas);
  if (d.jenis === "kutipan" && d.teks.trim())
    kartuKutipan(ctx, d, huruf, TEPI, atas, l, bawah - atas);
  const y = u.t - u.bawah - 68;
  logo(
    ctx,
    huruf,
    TEPI,
    y,
    w.tinta,
    false,
    d.warna === "ceri" ? "#FFFFFF" : undefined,
  );
  if (d.instagram) {
    ctx.textAlign = "right";
    ctx.fillStyle = w.tinta;
    ctx.font = `600 34px ${huruf.isi}`;
    ctx.fillText(`@${d.instagram}`, u.l - TEPI, y + 47, 400);
  }
  return kanvas;
}
