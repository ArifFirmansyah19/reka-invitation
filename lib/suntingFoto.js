// Menggambar hasil suntingan foto di browser. Semuanya memakai kanvas biasa
// tanpa ctx.filter, karena Safari di iPhone lama belum mengenalnya.
import { AWAL, NADA, RASIO } from "./suntingan";

const kanvas = (w, h) => {
  const k = document.createElement("canvas");
  k.width = Math.max(1, Math.round(w));
  k.height = Math.max(1, Math.round(h));
  const c = k.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingQuality = "high";
  return [k, c];
};

export function muatFoto(url) {
  return new Promise((beres, gagal) => {
    const g = new Image();
    const luar = /^https?:/.test(url) && !url.startsWith(location.origin);
    if (luar) g.crossOrigin = "anonymous";
    g.onload = () => beres(g);
    g.onerror = () =>
      gagal(new Error("Foto belum bisa dibuka. Cek internet, lalu coba lagi."));
    // Alamatnya dibedakan supaya tidak memakai simpanan browser yang tanpa izin
    // disunting
    g.src = luar ? `${url}${url.includes("?") ? "&" : "?"}sunting=1` : url;
  });
}

// Foto yang sudah diputar dan dibalik, ukuran penuh
export function tegakkan(gambar, { putar, balik }) {
  const [gw, gh] = [gambar.naturalWidth, gambar.naturalHeight];
  const miring = putar % 2 === 1;
  const [k, c] = kanvas(miring ? gh : gw, miring ? gw : gh);
  c.translate(k.width / 2, k.height / 2);
  if (balik) c.scale(-1, 1);
  c.rotate((putar * Math.PI) / 2);
  c.drawImage(gambar, -gw / 2, -gh / 2);
  return k;
}

function warnai(c, w, h, e) {
  const dasar = NADA[e.nada]?.[1] ?? {};
  const [terang, kontras, jenuh, hangat] = [
    "terang",
    "kontras",
    "jenuh",
    "hangat",
  ].map((n) => Math.max(-100, Math.min(100, (dasar[n] ?? 0) + e[n])) / 100);
  if (!terang && !kontras && !jenuh && !hangat) return;
  const data = c.getImageData(0, 0, w, h);
  const p = data.data;
  const kk = 1 + kontras * 0.7;
  const kj = 1 + jenuh;
  const kt = terang * 90;
  const kh = hangat * 38;
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i];
    let g = p[i + 1];
    let b = p[i + 2];
    const abu = 0.299 * r + 0.587 * g + 0.114 * b;
    r = abu + (r - abu) * kj;
    g = abu + (g - abu) * kj;
    b = abu + (b - abu) * kj;
    p[i] = (r - 128) * kk + 128 + kt + kh;
    p[i + 1] = (g - 128) * kk + 128 + kt + kh * 0.15;
    p[i + 2] = (b - 128) * kk + 128 + kt - kh;
  }
  c.putImageData(data, 0, 0);
}

// Kabur kotak tiga kali di gambar kecil, lalu dibesarkan. Hasilnya halus dan
// tetap cepat di HP.
function kaburkan(sumber, w, h, kuat, kecil) {
  const skala = Math.min(1, kecil / Math.max(w, h));
  const [k, c] = kanvas(w * skala, h * skala);
  const rasio = Math.max(k.width / sumber.width, k.height / sumber.height);
  const [sw, sh] = [sumber.width * rasio, sumber.height * rasio];
  c.drawImage(sumber, (k.width - sw) / 2, (k.height - sh) / 2, sw, sh);
  const jari = Math.max(1, Math.round(kuat * 0.09 * (kecil / 160)));
  const data = c.getImageData(0, 0, k.width, k.height);
  let dari = data.data;
  let ke = new Uint8ClampedArray(dari.length);
  const sapu = (panjang, baris, langkah, lompat) => {
    for (let b = 0; b < baris; b++)
      for (let s = 0; s < 3; s++) {
        const o = b * lompat + s;
        const di = (i) =>
          dari[o + Math.max(0, Math.min(panjang - 1, i)) * langkah];
        let jumlah = 0;
        for (let i = -jari; i <= jari; i++) jumlah += di(i);
        for (let i = 0; i < panjang; i++) {
          ke[o + i * langkah] = jumlah / (2 * jari + 1);
          jumlah += di(i + jari + 1) - di(i - jari);
        }
      }
    for (let i = 3; i < ke.length; i += 4) ke[i] = 255;
    [dari, ke] = [ke, dari];
  };
  for (let n = 0; n < 3; n++) {
    sapu(k.width, k.height, 4, k.width * 4);
    sapu(k.height, k.width, k.width * 4, 4);
  }
  data.data.set(dari);
  c.putImageData(data, 0, 0);
  return k;
}

function jalur(c, bentuk, x, y, w, h) {
  c.beginPath();
  if (bentuk === "oval")
    c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (bentuk === "lengkung") {
    const r = Math.min(w / 2, h);
    c.moveTo(x, y + h);
    c.lineTo(x, y + r);
    c.arc(x + w / 2, y + r, w / 2, Math.PI, 0);
    c.lineTo(x + w, y + h);
    c.closePath();
  } else {
    const r = bentuk === "tumpul" ? Math.min(w, h) * 0.07 : 0;
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
}

const gelapkan = (hex, kadar) =>
  `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * kadar)).join(" ")})`;

// sumber: hasil tegakkan(). maks: sisi terpanjang hasilnya.
export function gambarSuntingan(sumber, suntingan, maks) {
  const e = { ...AWAL, ...suntingan };
  const { x, y, w, h } = e.potong;
  const [pw, ph] = [w * sumber.width, h * sumber.height];
  const skala = Math.min(1, maks / Math.max(pw, ph));
  const [foto, cf] = kanvas(pw * skala, ph * skala);
  cf.drawImage(
    sumber,
    x * sumber.width,
    y * sumber.height,
    pw,
    ph,
    0,
    0,
    foto.width,
    foto.height,
  );
  warnai(cf, foto.width, foto.height, e);
  if (e.latar === "tidak") return foto;

  if (e.latar === "fokus") {
    const [hasil, c] = kanvas(foto.width, foto.height);
    const buram = kaburkan(foto, foto.width, foto.height, e.kabur, 320);
    c.drawImage(buram, 0, 0, hasil.width, hasil.height);
    const [tajam, ct] = kanvas(foto.width, foto.height);
    ct.drawImage(foto, 0, 0);
    // Lingkaran yang tetap tajam, tepinya memudar
    const jari = (Math.max(foto.width, foto.height) * e.ukuran) / 160;
    const g = ct.createRadialGradient(
      e.titik.x * foto.width,
      e.titik.y * foto.height,
      jari * 0.45,
      e.titik.x * foto.width,
      e.titik.y * foto.height,
      jari,
    );
    g.addColorStop(0, "rgb(0 0 0 / 1)");
    g.addColorStop(1, "rgb(0 0 0 / 0)");
    ct.globalCompositeOperation = "destination-in";
    ct.fillStyle = g;
    ct.fillRect(0, 0, tajam.width, tajam.height);
    c.drawImage(tajam, 0, 0);
    return hasil;
  }

  const rasio = RASIO.find(([id]) => id === e.kertas)[2];
  const [hasil, c] = kanvas(
    rasio > 1 ? maks : maks * rasio,
    rasio > 1 ? maks / rasio : maks,
  );
  const [kw, kh] = [hasil.width, hasil.height];
  if (e.latar === "buram") {
    c.drawImage(kaburkan(foto, kw, kh, e.kabur, 160), 0, 0, kw, kh);
    c.fillStyle = "rgb(0 0 0 / 0.14)";
    c.fillRect(0, 0, kw, kh);
  } else if (e.latar === "gradasi") {
    const g = c.createLinearGradient(0, 0, kw * 0.35, kh);
    g.addColorStop(0, e.warna);
    g.addColorStop(1, gelapkan(e.warna, 0.45));
    c.fillStyle = g;
    c.fillRect(0, 0, kw, kh);
  } else {
    c.fillStyle = e.warna;
    c.fillRect(0, 0, kw, kh);
  }
  const muat = Math.min(kw / foto.width, kh / foto.height) * (e.ukuran / 100);
  const [fw, fh] = [foto.width * muat, foto.height * muat];
  const fx = (kw - fw) / 2;
  const fy = (kh - fh) * (e.letak / 100);
  const tebal = Math.max(3, kw * 0.014);
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.32)";
  c.shadowBlur = kw * 0.05;
  c.shadowOffsetY = kw * 0.018;
  c.fillStyle = e.garis ? "#FFFFFF" : "#000000";
  if (e.garis)
    jalur(c, e.bentuk, fx - tebal, fy - tebal, fw + tebal * 2, fh + tebal * 2);
  else jalur(c, e.bentuk, fx + 1, fy + 1, fw - 2, fh - 2);
  c.fill();
  c.restore();
  c.save();
  jalur(c, e.bentuk, fx, fy, fw, fh);
  c.clip();
  c.drawImage(foto, fx, fy, fw, fh);
  c.restore();
  return hasil;
}

export const keFile = (k) =>
  new Promise((beres, gagal) =>
    k.toBlob(
      (b) =>
        b
          ? beres(new File([b], "foto.jpg", { type: "image/jpeg" }))
          : gagal(new Error("Foto gagal diproses. Coba lagi.")),
      "image/jpeg",
      0.93,
    ),
  );
