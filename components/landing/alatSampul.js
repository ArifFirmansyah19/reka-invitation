// Dipakai semua sampul. Satuannya cqi (lebar kotak sampulnya sendiri).
export const pas = (maks, ruang, huruf) => ({
  fontSize: `${Math.min(maks, ruang / huruf).toFixed(1)}cqi`,
});

// Foto unggahan pengunjung menggantikan foto contoh dan selalu memenuhi kotaknya
export const gambar = (nama, foto) =>
  foto
    ? {
        backgroundImage: `url("${foto.url}")`,
        backgroundSize: "cover",
        backgroundPosition: foto.posisi,
      }
    : { backgroundImage: `url("/foto/${nama}.webp")` };
