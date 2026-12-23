// Langkah berikutnya untuk satu undangan, dari sudut pandang pemiliknya.
// bayar adalah status bukti terakhir: menunggu, diterima, atau ditolak.
export function langkah(u) {
  const atur = `/user/undangan/${u.id}`;
  if (u.status_pesanan === "batal")
    return { ket: "Pesanan ini dibatalkan.", href: atur, tombol: "Lihat" };
  if (!u.lunas_pada) {
    if (u.bayar === "menunggu")
      return {
        ket: "Bukti bayar sedang dicek admin.",
        href: atur,
        tombol: "Lengkapi isi",
      };
    if (u.bayar === "ditolak")
      return {
        ket: "Bukti bayar ditolak. Kirim lagi, ya.",
        href: `${atur}/bayar`,
        tombol: "Kirim ulang bukti",
        penting: true,
      };
    return u.keadaan === "menunggu"
      ? {
          ket: "Isinya sudah siap. Tinggal bayar.",
          href: `${atur}/bayar`,
          tombol: "Bayar",
          penting: true,
        }
      : {
          ket: "Lengkapi isinya, lalu bayar saat mau tayang.",
          href: atur,
          tombol: "Lengkapi isi",
          penting: true,
        };
  }
  if (u.keadaan === "aktif")
    return {
      ket: "Sudah bisa dibuka tamu.",
      href: `/user/tamu?undangan=${u.id}`,
      tombol: "Kirim ke tamu",
      penting: true,
    };
  if (u.keadaan === "habis")
    return {
      ket: "Masa tayangnya habis. Hubungi admin untuk memperpanjang.",
      href: atur,
      tombol: "Lihat",
    };
  if (u.keadaan === "nonaktif")
    return {
      ket: "Sedang dimatikan admin. Tamu tidak bisa membukanya.",
      href: atur,
      tombol: "Lihat",
    };
  if (u.keadaan === "menunggu")
    return {
      ket: "Sudah lunas. Menunggu admin menayangkan.",
      href: atur,
      tombol: "Lihat",
    };
  return u.cara === "admin"
    ? {
        ket: "Sudah lunas. Admin sedang mengerjakannya.",
        href: atur,
        tombol: "Lihat",
      }
    : {
        ket: "Sudah lunas. Lengkapi isinya, lalu tayangkan.",
        href: atur,
        tombol: "Lengkapi isi",
        penting: true,
      };
}

// Bagi pemiliknya, undangan yang siap tapi belum dibayar ya "belum lunas"
export const statusSaya = (keadaan, lunas) =>
  keadaan === "menunggu" && !lunas ? "belum" : keadaan;
