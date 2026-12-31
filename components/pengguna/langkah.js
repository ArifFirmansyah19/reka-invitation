import { acaraSiap } from "@/lib/isian";
import { tanpaPengganti } from "@/lib/kosong";

// Langkah berikutnya untuk satu undangan, dari sudut pandang pemiliknya.
// bayar adalah status bukti terakhir: menunggu, diterima, atau ditolak.
export function langkah(u) {
  const atur = `/user/undangan/${u.id}`;
  if (u.status_pesanan === "batal")
    return { ket: "Pesanan ini dibatalkan.", href: atur, tombol: "Lihat" };
  const admin = u.cara === "admin";
  if (!u.lunas_pada) {
    if (admin && !u.data_dikirim_pada && !u.dari_admin)
      return {
        ket: "Isi datanya dulu, lalu kirim ke admin.",
        href: `${atur}#isi-data`,
        tombol: "Isi data",
        penting: true,
      };
    if (u.bayar === "menunggu")
      return {
        ket: "Bukti bayar sedang dicek admin.",
        href: admin ? atur : `${atur}/edit`,
        tombol: admin ? "Lihat" : "Lengkapi isi",
      };
    if (u.bayar === "ditolak")
      return {
        ket: "Bukti bayar ditolak. Kirim lagi, ya.",
        href: `${atur}/bayar`,
        tombol: "Kirim ulang bukti",
        penting: true,
      };
    return admin || u.keadaan === "menunggu"
      ? {
          ket: admin
            ? "Datamu sudah masuk ke admin. Tinggal checkout."
            : "Isinya sudah siap. Tinggal checkout.",
          href: `${atur}/bayar`,
          tombol: "Checkout",
          penting: true,
        }
      : {
          ket: "Lengkapi isinya, lalu bayar saat mau tayang.",
          href: `${atur}/edit`,
          tombol: "Lengkapi isi",
          penting: true,
        };
  }
  if (u.keadaan === "aktif")
    return {
      ket: "Sudah bisa dibuka tamu.",
      href: `/user/blast?undangan=${u.id}`,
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
      ket: u.dimatikan_sendiri
        ? "Sedang kamu matikan. Tamu tidak bisa membukanya."
        : "Sedang dimatikan admin. Tamu tidak bisa membukanya.",
      href: atur,
      tombol: "Lihat",
    };
  if (u.keadaan === "menunggu")
    return {
      ket: "Sudah lunas. Menunggu admin menayangkan.",
      href: atur,
      tombol: "Lihat",
    };
  return admin
    ? {
        ket: "Sudah lunas. Admin sedang mengerjakannya.",
        href: atur,
        tombol: "Lihat",
      }
    : {
        ket: "Sudah lunas. Lengkapi isinya, lalu tayangkan.",
        href: `${atur}/edit`,
        tombol: "Lengkapi isi",
        penting: true,
      };
}

// Bagi pemiliknya, undangan yang siap tapi belum dibayar ya "belum lunas"
export const statusSaya = (keadaan, lunas) =>
  keadaan === "menunggu" && !lunas ? "belum" : keadaan;

// Keadaan pembayaran satu pesanan, untuk Keranjang dan Riwayat pemesanan
export const keadaanBayar = (u) =>
  u.status_pesanan === "batal"
    ? "batal"
    : u.lunas_pada
      ? "lunas"
      : u.bayar === "menunggu"
        ? "dicek"
        : u.bayar === "ditolak"
          ? "ditolak"
          : "belum";

// Yang wajib ada sebelum tayang: nama, dan bagian formulir tempat mengisinya
const WAJIB = [
  ["nama panggilan", "mempelai", (_, u) => u.wanita && u.pria],
  ["tanggal acara", "acara", (_, u) => u.tanggal_acara],
  ["jam acara", "acara", (isi) => acaraSiap(isi.acara).length],
  ["nama tempat", "acara", (isi) => isi.tempat?.nama],
  ["foto sampul", "foto", (isi) => isi.foto?.utama?.url],
];

export const sebut = (daftar) =>
  daftar.length < 2
    ? daftar.join("")
    : `${daftar.slice(0, -1).join(", ")} dan ${daftar.at(-1)}`;

export const kurangIsi = (u) => {
  const nyata = tanpaPengganti(u);
  return WAJIB.filter(([, , ada]) => !ada(u.isi, nyata));
};

// Yang dibutuhkan admin supaya bisa menyusun tanpa bertanya lagi. Sama dengan
// yang diperiksa database di kirim_data_admin.
const DATA_ADMIN = [
  ["nama panggilan", (_, u) => u.wanita && u.pria],
  ["tanggal acara", (_, u) => u.tanggal_acara],
  ["nama lengkap mempelai wanita", (isi) => isi.wanita?.lengkap],
  ["nama lengkap mempelai pria", (isi) => isi.pria?.lengkap],
  ["jam acara", (isi) => isi.acara?.some((a) => a.mulai)],
  ["nama tempat", (isi) => isi.tempat?.nama],
  ["alamat tempat", (isi) => isi.tempat?.alamat],
  ["foto sampul", (isi) => isi.foto?.utama?.url],
];
export const kurangData = (u) => {
  const nyata = tanpaPengganti(u);
  return DATA_ADMIN.filter(([, ada]) => !ada(u.isi, nyata)).map(
    ([nama]) => nama,
  );
};

// Empat langkah di halaman undangan: isi, bayar, tayangkan, sebar. kini adalah
// langkah yang sedang dikerjakan. null kalau undangannya tidak jalan lagi.
export function panduan(u) {
  const { pesanan } = u;
  if (pesanan.status === "batal" || ["habis", "nonaktif"].includes(u.keadaan))
    return null;
  const alamat = `/user/undangan/${u.id}`;
  const kurang = kurangIsi(u);
  const terisi = !kurang.length;
  const lunas = Boolean(pesanan.lunas_pada);
  const bukti = u.pembayaran[0]?.status;
  const dicek = !lunas && bukti === "menunggu";
  const admin = pesanan.cara === "admin";
  const tayang = u.keadaan === "aktif";
  // Kalau dibuatkan admin: datanya dikirim, dibayar, lalu undangannya disusun
  const [ISI, BAYAR] = [0, 1];
  const terkirim =
    lunas || Boolean(pesanan.data_dikirim_pada) || pesanan.dari_admin;
  const nama = admin
    ? ["Isi data", "Bayar", "Disusun", "Sebar"]
    : ["Isi", "Bayar", "Tayangkan", "Sebar"];
  const selesai = admin
    ? [terkirim, lunas, tayang, false]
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
      href: `/user/blast?undangan=${u.id}`,
      tombol: "Kirim ke tamu",
    });
  if (admin && !terkirim)
    return hasil(ISI, {
      judul: "Isi datanya, admin yang menyusun",
      ket: "Nama, acara, dan foto cukup diisi sekali di bawah. Setelah itu kirim ke WhatsApp admin.",
      href: "#isi-data",
      tombol: "Isi data",
    });
  if (!terisi && !admin)
    return hasil(ISI, {
      judul: "Lengkapi isi undanganmu",
      ket: `Tinggal ${sebut(kurang.map(([nama]) => nama))}. Setelah diisi, tekan Simpan draf.`,
      href: `${alamat}/edit?bagian=isi#${kurang[0][1]}`,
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
            ? "Datamu sudah masuk. Admin mulai menyusun setelah pembayaranmu diterima."
            : "Isinya sudah lengkap. Setelah lunas, undanganmu bisa ditayangkan.",
      href: `${alamat}/bayar`,
      tombol: bukti === "ditolak" ? "Kirim ulang bukti" : "Checkout",
    });
  if (admin && u.keadaan === "draf")
    return hasil(2, {
      judul: "Admin sedang menyusun undanganmu",
      ket: "Tidak ada yang perlu kamu lakukan sekarang. Admin mengabarimu lewat WhatsApp kalau sudah bisa dicek.",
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
