const GALAT = {
  penuh:
    "Google Drive pengantinnya penuh. Unduh dulu fotonya, lalu kirim langsung ke mereka.",
  sibuk: "Sedang ramai yang menyimpan foto. Tunggu satu menit, lalu coba lagi.",
  batas: "Tempat fotonya sudah penuh. Fotomu tetap bisa diunduh.",
  tidak_ada: "RekaBooth ini sudah ditutup. Fotomu tetap bisa diunduh.",
  putus: "Google Drive pengantinnya terputus. Fotomu tetap bisa diunduh.",
  besar: "Fotonya terlalu besar. Coba jepret lagi.",
};

// Mengirim foto tamu ke Google Drive pengantin. Hasilnya kabar berhasil, atau
// melempar Error berisi pesan yang bisa langsung dibaca tamu.
export async function kirimFoto({ alamat, slug, nama, foto, wanita, pria }) {
  let hasil;
  try {
    const res = await fetch(
      `${alamat}?${new URLSearchParams({ slug, nama })}`,
      {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: foto,
      },
    );
    hasil = await res.json();
  } catch {
    throw new Error("Belum tersimpan. Cek internet, lalu coba lagi.");
  }
  if (hasil.kode !== "ok")
    throw new Error(
      GALAT[hasil.kode] ??
        "Belum tersimpan. Coba lagi, atau unduh dulu fotonya.",
    );
  return `Terkirim ke ${wanita} dan ${pria} dengan nama ${hasil.nama.replace(/\.jpg$/, "")}.`;
}
