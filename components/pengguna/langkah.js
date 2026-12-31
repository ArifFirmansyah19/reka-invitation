import { acaraSiap } from "@/lib/isian";
import { tanpaPengganti } from "@/lib/kosong";
import { uraiTanggal } from "@/lib/tanggal";

// Di daftar undangan isinya tidak dibawa semua, hanya yang wajib
const lengkap = (u) =>
  !kurangIsi({
    ...u,
    isi: u.isi ?? {
      acara: u.acara,
      tempat: { nama: u.tempat_nama },
      foto: { utama: u.foto },
    },
  }).length;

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
        href: `${atur}/bayar`,
        tombol: "Lihat pembayaran",
        ditinjau: true,
      };
    if (u.bayar === "ditolak")
      return {
        ket: "Bukti bayarmu ditolak. Lihat alasannya, ya.",
        href: `${atur}/bayar`,
        tombol: "Lihat pilihannya",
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
      : lengkap(u)
        ? {
            ket: "Isinya sudah lengkap.",
            href: `${atur}/bayar`,
            tombol: "Checkout",
            penting: true,
          }
        : {
            ket: "Tinggal lengkapi isinya.",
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
    : lengkap(u)
      ? {
          ket: "Sudah lunas. Tinggal ditayangkan.",
          href: atur,
          tombol: "Tayangkan",
          penting: true,
        }
      : {
          ket: "Sudah lunas. Lengkapi isinya, lalu tayangkan.",
          href: `${atur}/edit`,
          tombol: "Lengkapi isi",
          penting: true,
        };
}

// Bagi pemiliknya, undangan yang siap tapi belum dibayar ya "belum lunas"
export const statusSaya = (keadaan, lunas, { batal, bukti } = {}) => {
  if (batal) return "batal";
  if (!lunas && bukti === "ditolak") return "bukti_ditolak";
  if (!lunas && bukti === "menunggu") return "dicek";
  if (lunas && keadaan === "draf") return "lunas";
  return keadaan === "menunggu" && !lunas ? "belum" : keadaan;
};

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

// Kalau dibuatkan admin: datanya dikirim, dibayar, lalu undangannya disusun
const TAHAP = {
  sendiri: ["Isi", "Edit", "Checkout", "Bayar", "Tayang", "Sebar"],
  admin: ["Isi", "Checkout", "Bayar", "Disusun", "Sebar"],
};

// Posisi undangan untuk kartunya di daftar. null kalau tidak jalan lagi.
export function posisi(u) {
  if (u.status_pesanan === "batal" || ["habis", "nonaktif"].includes(u.keadaan))
    return null;
  const admin = u.cara === "admin";
  const nama = TAHAP[admin ? "admin" : "sendiri"];
  const terisi = admin ? u.data_dikirim_pada || u.dari_admin : lengkap(u);
  const di =
    u.keadaan === "aktif"
      ? "Sebar"
      : u.lunas_pada
        ? admin
          ? "Disusun"
          : "Tayang"
        : ["menunggu", "ditolak"].includes(u.bayar)
          ? "Bayar"
          : terisi || u.keadaan === "menunggu"
            ? "Checkout"
            : "Isi";
  return { di, ke: nama.indexOf(di) + 1, dari: nama.length };
}

// Bahan untuk Tahap.jsx. di: nama langkah yang sedang dikerjakan.
export function jejak(u, di) {
  const { pesanan } = u;
  const admin = pesanan.cara === "admin";
  const nama = TAHAP[admin ? "admin" : "sendiri"];
  const lunas = Boolean(pesanan.lunas_pada);
  const tayang = u.keadaan === "aktif";
  const checkout = lunas || di === "Bayar" || u.pembayaran.length > 0;
  const isi = admin
    ? lunas || Boolean(pesanan.data_dikirim_pada) || pesanan.dari_admin
    : !kurangIsi(u).length;
  const beres = {
    Isi: isi,
    Edit: isi && (checkout || di === "Checkout"),
    Checkout: checkout,
    Bayar: lunas,
    Disusun: tayang,
    Tayang: tayang,
  };
  return {
    nama,
    selesai: nama.map((n) => Boolean(beres[n])),
    kini: nama.indexOf(di),
    ditolak: !lunas && di === "Bayar" && u.pembayaran[0]?.status === "ditolak",
  };
}

// Yang perlu dikerjakan sekarang di halaman undangan. null kalau undangannya
// tidak jalan lagi.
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
  const terkirim =
    lunas || Boolean(pesanan.data_dikirim_pada) || pesanan.dari_admin;
  const hasil = (di, sisa) => ({
    jejak: jejak(u, di),
    // Halaman undangan tidak perlu menulis tombol Checkout sekali lagi
    diBayar: ["Edit", "Checkout", "Bayar"].includes(di),
    ...sisa,
  });

  if (tayang)
    return hasil("Sebar", {
      judul: "Undanganmu sudah tayang!",
      ket: "Tambahkan nama tamu, lalu kirim lewat WhatsApp. Tiap tamu mendapat link dengan namanya sendiri.",
      href: `/user/blast?undangan=${u.id}`,
      tombol: "Kirim ke tamu",
    });
  if (admin && !terkirim)
    return hasil("Isi", {
      judul: "Isi datanya, admin yang menyusun",
      ket: "Nama, acara, dan foto cukup diisi sekali di bawah. Setelah itu kirim ke WhatsApp admin.",
      href: "#isi-data",
      tombol: "Isi data",
    });
  if (!terisi && !admin)
    return hasil("Isi", {
      judul: "Lengkapi isi undanganmu",
      ket: `Tinggal ${sebut(kurang.map(([nama]) => nama))}. Setelah diisi, tekan Simpan draf.`,
      href: `${alamat}/edit?bagian=isi#${kurang[0][1]}`,
      tombol: "Isi sekarang",
    });
  if (dicek)
    return hasil("Bayar", {
      judul: "Bukti bayarmu sedang dicek",
      ket: "Biasanya selesai di hari yang sama. Tidak ada yang perlu kamu lakukan sekarang.",
    });
  if (!lunas && bukti === "ditolak")
    return hasil("Bayar", {
      judul: "Bukti bayarmu ditolak",
      ket: `${u.pembayaran[0].alasan ?? ""} Kamu bisa kirim bukti lagi, bayar ulang, atau batalkan.`.trim(),
      href: `${alamat}/bayar`,
      tombol: "Lihat pilihannya",
    });
  if (!lunas)
    return hasil(admin ? "Checkout" : "Edit", {
      judul: admin ? "Datamu sudah masuk" : "Isinya sudah lengkap?",
      ket: admin
        ? "Tinggal checkout. Admin mulai menyusun setelah pembayaranmu diterima."
        : "Kalau sudah pas, langsung checkout saja.",
      href: `${alamat}/bayar`,
      tombol: "Checkout",
      keranjang: true,
      kedua: admin ? null : { href: `${alamat}/edit`, tombol: "Edit lagi" },
    });
  if (admin && u.keadaan === "draf")
    return hasil("Disusun", {
      judul: "Admin sedang menyusun undanganmu",
      ket: "Tidak ada yang perlu kamu lakukan sekarang. Admin mengabarimu lewat WhatsApp kalau sudah bisa dicek.",
    });
  if (u.keadaan === "menunggu")
    return hasil(admin ? "Disusun" : "Tayang", {
      judul: "Menunggu admin menayangkan",
      ket: "Undanganmu sudah beres. Admin mengeceknya sebentar, lalu linknya bisa disebar.",
    });
  return hasil(admin ? "Disusun" : "Tayang", {
    judul: "Tayangkan undanganmu",
    ket: "Lihat hasilnya sekali lagi, karena setelah tayang isinya dikunci. Kalau sudah pas, tayangkan supaya tamu bisa membukanya.",
    aksi: true,
    tombol: "Tayangkan undangan",
    cek: [
      [
        "Mempelai",
        `${u.isi.wanita?.lengkap || u.wanita} & ${u.isi.pria?.lengkap || u.pria}`,
      ],
      ["Tanggal", uraiTanggal(u.tanggal_acara).panjang],
      [
        "Jam",
        acaraSiap(u.isi.acara)
          .map((a) => `${a.nama ? `${a.nama} ` : ""}${a.mulai}`)
          .join(", "),
      ],
      [
        "Tempat",
        [u.isi.tempat?.nama, u.isi.tempat?.alamat].filter(Boolean).join(", "),
      ],
    ],
  });
}
