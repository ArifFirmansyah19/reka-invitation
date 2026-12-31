// Letak foto dan tulisan untuk bingkai bergambar. Dipakai saat menampilkan
// contoh (StripBooth) dan saat menggambar foto jadinya (strip.js), supaya
// keduanya selalu sama. Satuannya lebar strip, yaitu 310.
export const LEBAR = 310;

// Peredup di bawah tulisan putih: [letak, kekuatan], dan bayangan hurufnya
export const GELAP = [
  [0, 0],
  [0.4, 0.42],
  [1, 0.55],
];
export const BAYANG = "rgba(0, 0, 0, 0.55)";

// foto dipakai kalau letaknya tidak berderet. dari: jepretan ke berapa yang
// dipasang, putar: kemiringannya dalam derajat.
export function letakFoto({ foto, jumlah, atas, tepi, jarak }) {
  if (foto) return foto;
  const l = LEBAR - tepi * 2;
  const t = l * 0.75;
  return Array.from({ length: jumlah }, (_, i) => ({
    x: tepi,
    y: atas + i * (t + jarak),
    l,
    t,
  }));
}

// Template tanpa susunan sendiri hanya punya nama dan tanggal
const BIASA = [{ isi: "{nama}" }, { isi: "{tanggal}" }];
export const barisTulisan = (bingkai) => bingkai.tetap?.teks ?? BIASA;

// Menempelkan tulisan buatan pemilik (booth.tulisan) ke tiap template
export const pasangTulisan = (semua, tulisan) =>
  semua.map((b) => ({
    ...b,
    ...(tulisan?.teks?.[b.id] && { ubah: tulisan.teks[b.id] }),
    ...(tulisan?.tanggal && { tanggalSendiri: tulisan.tanggal }),
  }));

// Isi tiap baris sebelum diubah pemilik.
// judul biasanya "Naya & Raka", tapi admin boleh menulis nama acara apa saja
export function tulisanBawaan(bingkai, { judul, tanggal }) {
  const [satu, ...sisa] = judul.split(" & ");
  const dua = sisa.join(" & ");
  const ganti = {
    nama: judul,
    nama1: satu,
    nama2: dua && `& ${dua}`,
    NAMA1: satu.toUpperCase(),
    NAMA2: dua && `& ${dua.toUpperCase()}`,
    inisial: [satu, dua]
      .map((n) => n.trim()[0]?.toUpperCase())
      .filter(Boolean)
      .join(" & "),
    tanggal: bingkai.tanggalSendiri ?? tanggal ?? "",
  };
  return barisTulisan(bingkai).map((t) =>
    t.isi.replace(/\{(\w+)\}/g, (_, k) => ganti[k] ?? ""),
  );
}

export function isiTulisan(bingkai, info) {
  const bawaan = tulisanBawaan(bingkai, info);
  return barisTulisan(bingkai).map((t, i) => {
    const isi = bingkai.ubah?.[i] ?? bawaan[i];
    const { x = LEBAR / 2, lebar = 270, rasio = 0.46, tebal = 400 } = t;
    return {
      ...t,
      isi,
      x,
      lebar,
      tebal,
      keluarga: `var(--font-${t.huruf}), serif`,
      ukuran: Math.min(t.ukuran, lebar / (Math.max(isi.length, 1) * rasio)),
    };
  });
}
