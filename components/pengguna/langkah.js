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
          ket: "Isinya sudah siap. Tinggal checkout.",
          href: `${atur}/bayar`,
          tombol: "Checkout",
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

// Yang wajib ada sebelum tayang: nama, dan bagian formulir tempat mengisinya
const WAJIB = [
  ["jam acara", "acara", (isi) => isi.acara?.length],
  ["nama tempat", "acara", (isi) => isi.tempat?.nama],
  ["foto utama", "foto", (isi) => isi.foto?.utama?.url],
];

const sebut = (daftar) =>
  daftar.length < 2
    ? daftar.join("")
    : `${daftar.slice(0, -1).join(", ")} dan ${daftar.at(-1)}`;

export const kurangIsi = (isi) => WAJIB.filter(([, , ada]) => !ada(isi));

// Empat langkah di halaman undangan: isi, bayar, tayangkan, sebar. kini adalah
// langkah yang sedang dikerjakan. null kalau undangannya tidak jalan lagi.
export function panduan(u) {
  const { pesanan } = u;
  if (pesanan.status === "batal" || ["habis", "nonaktif"].includes(u.keadaan))
    return null;
  const alamat = `/user/undangan/${u.id}`;
  const kurang = kurangIsi(u.isi);
  const terisi = !kurang.length;
  const lunas = Boolean(pesanan.lunas_pada);
  const bukti = u.pembayaran[0]?.status;
  const dicek = !lunas && bukti === "menunggu";
  const admin = pesanan.cara === "admin";
  const tayang = u.keadaan === "aktif";
  // Kalau dibuatkan admin, bayar dulu, baru undangannya disusun
  const [ISI, BAYAR] = admin ? [1, 0] : [0, 1];
  const nama = admin
    ? ["Bayar", "Disusun", "Tayangkan", "Sebar"]
    : ["Isi", "Bayar", "Tayangkan", "Sebar"];
  const selesai = admin
    ? [lunas, lunas && terisi, tayang, false]
    : [terisi, lunas, tayang, false];
  const hasil = (kini, sisa) => ({
    nama,
    selesai,
    kini,
    diBayar: kini === BAYAR,
    ...sisa,
  });

  if (tayang)
    return hasil(3, {
      judul: "Undanganmu sudah tayang!",
      ket: "Tambahkan nama tamu, lalu kirim lewat WhatsApp. Tiap tamu mendapat link dengan namanya sendiri.",
      href: `/user/tamu?undangan=${u.id}`,
      tombol: "Kirim ke tamu",
    });
  if (!terisi && !admin)
    return hasil(ISI, {
      judul: "Lengkapi isi undanganmu",
      ket: `Tinggal ${sebut(kurang.map(([nama]) => nama))}. Setelah diisi, tekan Simpan undangan di bagian bawah.`,
      href: `#${kurang[0][1]}`,
      tombol: "Isi sekarang",
    });
  if (dicek)
    return hasil(BAYAR, {
      judul: "Bukti bayarmu sedang dicek",
      ket: "Biasanya selesai di hari yang sama. Tidak ada yang perlu kamu lakukan sekarang.",
    });
  if (!lunas)
    return hasil(BAYAR, {
      judul: bukti === "ditolak" ? "Kirim ulang bukti bayar" : "Tinggal bayar",
      ket:
        bukti === "ditolak"
          ? `Bukti sebelumnya ditolak. ${u.pembayaran[0].alasan ?? ""}`.trim()
          : admin
            ? "Admin menghubungimu lewat WhatsApp untuk meminta data dan foto."
            : "Isinya sudah lengkap. Setelah lunas, undanganmu bisa ditayangkan.",
      href: `${alamat}/bayar`,
      tombol: bukti === "ditolak" ? "Kirim ulang bukti" : "Checkout",
    });
  if (!terisi)
    return hasil(ISI, {
      judul: "Admin sedang menyusun undanganmu",
      ket: "Admin menghubungimu lewat WhatsApp kalau ada data yang kurang.",
    });
  if (u.keadaan === "menunggu")
    return hasil(2, {
      judul: "Menunggu admin menayangkan",
      ket: "Undanganmu sudah beres. Admin mengeceknya sebentar, lalu linknya bisa disebar.",
    });
  return hasil(2, {
    judul: "Tayangkan undanganmu",
    ket: "Lihat hasilnya sekali lagi, karena setelah tayang isinya dikunci. Kalau sudah pas, tayangkan supaya tamu bisa membukanya.",
    aksi: true,
    tombol: "Tayangkan undangan",
  });
}
