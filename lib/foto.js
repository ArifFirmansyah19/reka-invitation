const SISI_MAKS = 1400;
const UKURAN_MAKS = 20 * 1024 * 1024;

export const FOTO_MAKS = 3;

// Mengecilkan foto di browser pengunjung. Tidak ada yang dikirim ke server.
export async function siapkanFoto(berkas) {
  if (!berkas.type.startsWith("image/"))
    throw new Error("File itu bukan foto. Pilih JPG, PNG, atau WebP.");
  if (berkas.size > UKURAN_MAKS)
    throw new Error("Foto terlalu besar. Pilih yang di bawah 20 MB.");

  let gambar;
  try {
    gambar = await createImageBitmap(berkas);
  } catch {
    throw new Error("Foto tidak bisa dibuka. Coba simpan ulang sebagai JPG.");
  }

  const skala = Math.min(1, SISI_MAKS / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  const ctx = kanvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, kanvas.width, kanvas.height);
  ctx.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  gambar.close();

  const hasil = await new Promise((selesai) =>
    kanvas.toBlob(selesai, "image/jpeg", 0.86),
  );
  if (!hasil) throw new Error("Foto gagal diproses. Coba foto lain.");
  return {
    url: URL.createObjectURL(hasil),
    mendatar: kanvas.width > kanvas.height,
  };
}

// Foto mendatar digeser ke samping, foto tegak digeser naik turun
export const posisiFoto = (foto, geser) =>
  foto.mendatar ? `${geser}% 35%` : `50% ${geser}%`;

// Logo diberi latar putih, lalu tepi kosongnya dipotong supaya besarnya seragam
export async function siapkanLogo(berkas) {
  if (!berkas.type.startsWith("image/"))
    throw new Error("File itu bukan gambar. Pilih PNG, SVG, atau JPG.");
  const url = URL.createObjectURL(berkas);
  const gambar = new Image();
  gambar.src = url;
  try {
    await gambar.decode();
  } catch {
    throw new Error("Logo tidak bisa dibuka. Coba simpan sebagai PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
  const lebarAsli = gambar.naturalWidth || 600;
  const tinggiAsli = gambar.naturalHeight || 300;
  const skala = 2000 / Math.max(lebarAsli, tinggiAsli);
  const buat = (lebar, tinggi) => {
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.max(1, Math.round(lebar));
    kanvas.height = Math.max(1, Math.round(tinggi));
    const ctx = kanvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, kanvas.width, kanvas.height);
    return [kanvas, ctx];
  };
  const [penuh, ctx] = buat(lebarAsli * skala, tinggiAsli * skala);
  ctx.drawImage(gambar, 0, 0, penuh.width, penuh.height);
  const { data } = ctx.getImageData(0, 0, penuh.width, penuh.height);
  let [kiri, atas, kanan, bawah] = [penuh.width, penuh.height, -1, -1];
  for (let y = 0; y < penuh.height; y++)
    for (let x = 0; x < penuh.width; x++) {
      const i = (y * penuh.width + x) * 4;
      if (Math.min(data[i], data[i + 1], data[i + 2]) > 240) continue;
      kiri = Math.min(kiri, x);
      kanan = Math.max(kanan, x);
      atas = Math.min(atas, y);
      bawah = Math.max(bawah, y);
    }
  if (kanan < 0)
    throw new Error("Logo ini putih polos. Pakai versi yang berwarna.");
  const lebar = kanan - kiri + 1;
  const tinggi = bawah - atas + 1;
  const kecil = Math.min(1, 1200 / lebar, 480 / tinggi);
  const [hasil, tulis] = buat(lebar * kecil, tinggi * kecil);
  tulis.imageSmoothingQuality = "high";
  tulis.drawImage(
    penuh,
    kiri,
    atas,
    lebar,
    tinggi,
    0,
    0,
    hasil.width,
    hasil.height,
  );
  return new Promise((selesai) => hasil.toBlob(selesai, "image/jpeg", 0.95));
}
