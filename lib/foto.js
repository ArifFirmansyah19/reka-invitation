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
