// Foto dan gambar QRIS dari draf halaman Coba masih ada di browser. Diunggah
// satu per satu, lalu diganti nama berkasnya. unggah(file) mengembalikan
// { url, y }. Yang gagal dilewati dan dihitung.
export async function unggahDraf({ foto, amplop = [] }, batasFoto, unggah) {
  let gagal = 0;
  const naikkan = async (x) => {
    if (!x) return null;
    // Sudah terunggah sebelumnya, halamannya dimuat ulang sebelum disimpan
    if (!x.berkas)
      return x.url
        ? {
            url: x.url,
            y: x.y,
            ...(x.asli?.url && { asli: x.asli, sunting: x.sunting }),
          }
        : null;
    try {
      const naik = async (b) =>
        (await unggah(new File([b], "foto.jpg", { type: b.type }))).url;
      const url = await naik(x.berkas);
      return {
        url,
        y: x.y ?? 30,
        ...(x.asli && {
          asli: { url: await naik(x.asli) },
          sunting: x.sunting,
        }),
      };
    } catch {
      gagal++;
      return null;
    }
  };
  const jadi = { galeri: [] };
  for (const slot of ["utama", "wanita", "pria"])
    jadi[slot] = await naikkan(foto[slot]);
  for (const x of foto.galeri.slice(0, batasFoto)) {
    const f = await naikkan(x);
    if (f) jadi.galeri.push(f);
  }
  const hadiah = [];
  for (const { berkas, ...a } of amplop)
    hadiah.push(
      berkas ? { ...a, gambar: (await naikkan({ berkas }))?.url ?? "" } : a,
    );
  return { foto: jadi, amplop: hadiah, gagal };
}
