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

export const GAGAL_HAPUS = {
  aktif: { galat: "Undangannya masih aktif. Nonaktifkan dulu, baru dihapus." },
  dicek: { galat: "Bukti bayarnya masih dicek admin. Tunggu selesai dulu." },
  dibayar: {
    galat:
      "Sudah dibayar tapi belum tayang, jadi belum bisa dihapus. Hubungi admin.",
  },
  bukan_milik: { galat: "Undangan ini tidak bisa kamu hapus." },
};

// Yang aktif dimatikan dulu. Database memeriksanya sekali lagi.
export const bisaDihapus = (u, { lunas, dicek, boleh }) =>
  !dicek && (lunas ? ["nonaktif", "habis"].includes(u.keadaan) : boleh);

export const yakinHapus = (pasangan, lunas) =>
  `Hapus undangan ${pasangan}? Foto, daftar tamu, ucapan, dan semua isinya ikut terhapus dan tidak bisa dikembalikan.${lunas ? " Uang yang sudah dibayar tidak kembali. Catatan pembayaran dan invoicenya tetap ada." : ""}`;
