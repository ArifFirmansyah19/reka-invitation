// Yang dibuat pelanggan hanya diubah pelanggannya, yang dibuat admin hanya
// diubah admin. Database memeriksanya sekali lagi saat menyimpan.
export const adminBolehEdit = ({ pesanan, izin_admin }, akun) =>
  pesanan.cara === "admin" ||
  izin_admin ||
  !pesanan.pengguna_id ||
  pesanan.pengguna_id === akun;

export const pelangganBolehEdit = ({ pesanan }) =>
  pesanan.cara !== "admin" ||
  (!pesanan.dari_admin && !pesanan.data_dikirim_pada);

export const MILIK = {
  milik_pelanggan: {
    galat:
      "Undangan ini dibuat pelanggan, jadi hanya bisa diubah kalau dia mengizinkan.",
  },
  milik_admin: {
    galat: "Undangan ini disusun admin. Minta perubahannya lewat chat, ya.",
  },
};
