// Foto dari HP tamu dikecilkan dulu supaya cepat terkirim di gedung yang
// sinyalnya penuh. Sisi panjangnya tetap 2560, cukup untuk dicetak 20 x 30 cm.
const SISI = 2560;
const KECIL = 320;
const BATAS = 3.8 * 1024 * 1024;

const lukis = (gambar, sisi) => {
  const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.max(1, Math.round(gambar.width * skala));
  kanvas.height = Math.max(1, Math.round(gambar.height * skala));
  const ctx = kanvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, kanvas.width, kanvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  return kanvas;
};
const jadiJpg = (kanvas, mutu) =>
  new Promise((selesai) => kanvas.toBlob(selesai, "image/jpeg", mutu));

export async function siapkanFotoTamu(berkas) {
  let gambar;
  try {
    gambar = await createImageBitmap(berkas);
  } catch {
    throw new Error("Foto ini tidak bisa dibuka. Pilih yang lain.");
  }
  const besar = lukis(gambar, SISI);
  gambar.close();
  let isi;
  for (const mutu of [0.88, 0.78, 0.62]) {
    isi = await jadiJpg(besar, mutu);
    if (isi && isi.size <= BATAS) break;
  }
  const kecil = await jadiJpg(lukis(besar, KECIL), 0.75);
  // Safari baru melepas memorinya kalau kanvasnya dikosongkan
  besar.width = besar.height = 0;
  if (!isi || !kecil || isi.size > BATAS)
    throw new Error("Foto ini tidak bisa diproses. Pilih yang lain.");
  return { isi, kecil: URL.createObjectURL(kecil) };
}

const GALAT = {
  penuh: "Google Drive pengantinnya penuh. Kabari mereka, ya.",
  putus: "Google Drive pengantinnya terputus. Kabari mereka, ya.",
  batas: "Tempat fotonya sudah penuh.",
  tidak_ada: "Kiriman foto sudah ditutup.",
  besar: "Foto ini terlalu besar.",
};
const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

// Kalau sedang ramai atau sinyalnya hilang sebentar, dicoba lagi sendiri
export async function kirimFotoTamu({ alamat, kode, nama, isi }) {
  const q = new URLSearchParams({ slug: kode, jenis: "galeri", nama });
  for (let coba = 0; ; coba++) {
    const hasil = await fetch(`${alamat}?${q}`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: isi,
    })
      .then((r) => r.json())
      .catch(() => ({ kode: "jaringan" }));
    if (hasil.kode === "ok") return;
    if (GALAT[hasil.kode]) throw new Error(GALAT[hasil.kode]);
    const ulang = hasil.kode === "sibuk" ? 8 : 2;
    if (coba >= ulang)
      throw new Error(
        hasil.kode === "sibuk"
          ? "Sedang ramai yang mengirim. Coba lagi sebentar."
          : "Belum terkirim. Cek internet, lalu coba lagi.",
      );
    await jeda(
      hasil.kode === "sibuk" ? 7000 + Math.random() * 6000 : 1500 * (coba + 1),
    );
  }
}
