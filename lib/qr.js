// Pembuat kode QR kecil untuk link (mode byte, koreksi tingkat Q, versi 1-10).
// Tingkat Q membuat kodenya tetap terbaca walau seperempatnya kotor atau kusut.
const KOREKSI = [13, 22, 18, 26, 18, 24, 18, 22, 20, 24];
const BLOK = [1, 1, 2, 2, 4, 4, 6, 6, 8, 8];

function jumlahModul(v) {
  let hasil = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const n = Math.floor(v / 7) + 2;
    hasil -= (25 * n - 10) * n - 55;
    if (v >= 7) hasil -= 36;
  }
  return hasil;
}
const jumlahData = (v) =>
  Math.floor(jumlahModul(v) / 8) - KOREKSI[v - 1] * BLOK[v - 1];

// Perkalian di GF(256), dasar koreksi Reed-Solomon
function kali(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function pembagi(derajat) {
  const hasil = Array(derajat).fill(0);
  hasil[derajat - 1] = 1;
  let akar = 1;
  for (let i = 0; i < derajat; i++) {
    for (let j = 0; j < derajat; j++) {
      hasil[j] = kali(hasil[j], akar);
      if (j + 1 < derajat) hasil[j] ^= hasil[j + 1];
    }
    akar = kali(akar, 2);
  }
  return hasil;
}

function sisaBagi(data, bagi) {
  const hasil = bagi.map(() => 0);
  for (const b of data) {
    const faktor = b ^ hasil.shift();
    hasil.push(0);
    bagi.forEach((k, i) => (hasil[i] ^= kali(k, faktor)));
  }
  return hasil;
}

function susunData(byte, v) {
  const bit = [];
  const tulis = (nilai, panjang) => {
    for (let i = panjang - 1; i >= 0; i--) bit.push((nilai >>> i) & 1);
  };
  const muat = jumlahData(v) * 8;
  tulis(4, 4);
  tulis(byte.length, v < 10 ? 8 : 16);
  byte.forEach((b) => tulis(b, 8));
  tulis(0, Math.min(4, muat - bit.length));
  tulis(0, (8 - (bit.length % 8)) % 8);
  for (let isi = 0xec; bit.length < muat; isi ^= 0xec ^ 0x11) tulis(isi, 8);
  const data = [];
  for (let i = 0; i < bit.length; i += 8)
    data.push(bit.slice(i, i + 8).reduce((n, b) => n * 2 + b, 0));

  const blok = BLOK[v - 1];
  const koreksi = KOREKSI[v - 1];
  const semua = Math.floor(jumlahModul(v) / 8);
  const pendek = blok - (semua % blok);
  const panjang = Math.floor(semua / blok);
  const bagi = pembagi(koreksi);
  const daftar = [];
  for (let i = 0, k = 0; i < blok; i++) {
    const isi = data.slice(k, k + panjang - koreksi + (i < pendek ? 0 : 1));
    k += isi.length;
    const sisa = sisaBagi(isi, bagi);
    if (i < pendek) isi.push(null);
    daftar.push([...isi, ...sisa]);
  }
  return daftar[0].flatMap((_, i) =>
    daftar.map((b) => b[i]).filter((x) => x !== null),
  );
}

const TOPENG = [
  (x, y) => (x + y) % 2,
  (x, y) => y % 2,
  (x) => x % 3,
  (x, y) => (x + y) % 3,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
  (x, y) => ((x * y) % 2) + ((x * y) % 3),
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
];

function nilaiBuruk(m) {
  const n = m.length;
  let buruk = 0;
  const POLA = ["10111010000", "00001011101"];
  for (const g of [m, m[0].map((_, x) => m.map((b) => b[x]))])
    for (const b of g) {
      const teks = b.map(Number).join("");
      for (const r of teks.match(/0{5,}|1{5,}/g) ?? []) buruk += r.length - 2;
      for (const p of POLA)
        for (let i = teks.indexOf(p); i >= 0; i = teks.indexOf(p, i + 1))
          buruk += 40;
    }
  for (let y = 1; y < n; y++)
    for (let x = 1; x < n; x++)
      if (
        m[y][x] === m[y - 1][x] &&
        m[y][x] === m[y][x - 1] &&
        m[y][x] === m[y - 1][x - 1]
      )
        buruk += 3;
  const gelap = m.flat().filter(Boolean).length / (n * n);
  return buruk + Math.floor(Math.abs(gelap * 20 - 10)) * 10;
}

// Hasilnya larik baris berisi true untuk kotak gelap, tanpa tepi putih
export function buatQr(teks) {
  const byte = [...new TextEncoder().encode(teks)];
  let v = 1;
  while (
    v <= 10 &&
    (byte.length + (v < 10 ? 2 : 3)) * 8 - 4 > jumlahData(v) * 8
  )
    v++;
  if (v > 10) throw new Error("Link terlalu panjang untuk kode QR.");
  const n = v * 4 + 17;
  const m = Array.from({ length: n }, () => Array(n).fill(false));
  const tetap = m.map((b) => [...b]);
  const pasang = (x, y, gelap) => {
    m[y][x] = Boolean(gelap);
    tetap[y][x] = true;
  };

  for (let i = 0; i < n; i++) {
    pasang(6, i, i % 2 === 0);
    pasang(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [n - 4, 3],
    [3, n - 4],
  ])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const [x, y] = [cx + dx, cy + dy];
        const jarak = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < n && y >= 0 && y < n)
          pasang(x, y, jarak !== 2 && jarak !== 4);
      }
  if (v > 1) {
    const banyak = Math.floor(v / 7) + 2;
    const langkah = Math.ceil((n - 13) / (banyak * 2 - 2)) * 2;
    const letak = [6];
    for (let i = banyak - 2; i >= 0; i--) letak.push(n - 7 - i * langkah);
    letak.forEach((cx, i) =>
      letak.forEach((cy, j) => {
        const pojok = banyak - 1;
        if ((!i && !j) || (!i && j === pojok) || (i === pojok && !j)) return;
        for (let dy = -2; dy <= 2; dy++)
          for (let dx = -2; dx <= 2; dx++)
            pasang(
              cx + dx,
              cy + dy,
              Math.max(Math.abs(dx), Math.abs(dy)) !== 1,
            );
      }),
    );
  }
  const format = (topeng) => {
    const data = (3 << 3) | topeng;
    let sisa = data;
    for (let i = 0; i < 10; i++) sisa = (sisa << 1) ^ ((sisa >>> 9) * 0x537);
    const bit = ((data << 10) | sisa) ^ 0x5412;
    const b = (i) => (bit >>> i) & 1;
    for (let i = 0; i <= 5; i++) pasang(8, i, b(i));
    pasang(8, 7, b(6));
    pasang(8, 8, b(7));
    pasang(7, 8, b(8));
    for (let i = 9; i < 15; i++) pasang(14 - i, 8, b(i));
    for (let i = 0; i < 8; i++) pasang(n - 1 - i, 8, b(i));
    for (let i = 8; i < 15; i++) pasang(8, n - 15 + i, b(i));
    pasang(8, n - 8, true);
  };
  format(0);
  if (v >= 7) {
    let sisa = v;
    for (let i = 0; i < 12; i++) sisa = (sisa << 1) ^ ((sisa >>> 11) * 0x1f25);
    const bit = (v << 12) | sisa;
    for (let i = 0; i < 18; i++) {
      const a = n - 11 + (i % 3);
      const b = Math.floor(i / 3);
      pasang(a, b, (bit >>> i) & 1);
      pasang(b, a, (bit >>> i) & 1);
    }
  }

  const isi = susunData(byte, v);
  let i = 0;
  for (let kanan = n - 1; kanan >= 1; kanan -= 2) {
    if (kanan === 6) kanan = 5;
    for (let tegak = 0; tegak < n; tegak++)
      for (let j = 0; j < 2; j++) {
        const x = kanan - j;
        const y = ((kanan + 1) & 2) === 0 ? n - 1 - tegak : tegak;
        if (!tetap[y][x] && i < isi.length * 8) {
          m[y][x] = ((isi[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
  }

  const beri = (t) =>
    m.forEach((b, y) =>
      b.forEach((g, x) => {
        if (!tetap[y][x] && TOPENG[t](x, y) === 0) b[x] = !g;
      }),
    );
  let [terbaik, terendah] = [0, Infinity];
  for (let t = 0; t < 8; t++) {
    beri(t);
    format(t);
    const buruk = nilaiBuruk(m);
    if (buruk < terendah) [terbaik, terendah] = [t, buruk];
    beri(t);
  }
  beri(terbaik);
  format(terbaik);
  return m;
}
