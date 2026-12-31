import {
  Aperture,
  Camera,
  BadgePercent,
  Banknote,
  Bell,
  CircleCheckBig,
  CircleHelp,
  CircleUser,
  ClipboardList,
  DatabaseBackup,
  FilePenLine,
  FileText,
  HardDrive,
  History,
  Images,
  Landmark,
  LayoutDashboard,
  ListChecks,
  MailOpen,
  Megaphone,
  Mic,
  MessageCircle,
  MessageSquareQuote,
  Music,
  Palette,
  Quote,
  ReceiptText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  SquarePen,
  Tag,
  Users,
  Wallet,
} from "lucide-react";

// pemilik: true berarti hanya terlihat oleh pemilik utama.
// Halamannya sendiri juga dikunci dengan wajibPemilik() di server.
export const MENU = [
  {
    isi: [
      { href: "/admin", nama: "Ringkasan", Ikon: LayoutDashboard },
      { href: "/admin/notifikasi", nama: "Notifikasi", Ikon: Bell },
      { href: "/admin/chat", nama: "Chat", Ikon: MessageCircle },
      { href: "/admin/pesanan", nama: "Pesanan", Ikon: ReceiptText },
      { href: "/admin/buat", nama: "Buat undangan", Ikon: SquarePen },
      { href: "/admin/formulir", nama: "Formulir", Ikon: ClipboardList },
      { href: "/admin/undangan", nama: "Undangan", Ikon: MailOpen },
      {
        href: "/admin/pembayaran",
        grup: true,
        nama: "Pembayaran",
        ket: "Bukti masuk dan rekening",
        Ikon: Banknote,
        anak: [
          {
            href: "/admin/pembayaran/pelanggan",
            nama: "Pembayaran pelanggan",
            Ikon: ReceiptText,
          },
          {
            href: "/admin/pembayaran/rekening",
            nama: "Rekening Reka",
            Ikon: Landmark,
          },
        ],
      },
      { href: "/admin/invoice", nama: "Invoice", Ikon: FileText },
      { href: "/admin/pelanggan", nama: "Pelanggan", Ikon: Users },
    ],
  },
  {
    nama: "Isi website",
    isi: [
      { href: "/admin/tema", nama: "Tema", Ikon: Palette },
      { href: "/admin/musik", nama: "Musik", Ikon: Music },
      { href: "/admin/rekabooth", nama: "RekaBooth", Ikon: Aperture },
      { href: "/admin/galeri", nama: "GaleryManten", Ikon: Camera },
      { href: "/admin/kutipan", nama: "Kutipan", Ikon: Quote },
      { href: "/admin/konten", nama: "Konten Instagram", Ikon: Images },
      {
        href: "/admin/testimoni",
        nama: "Testimoni pelanggan",
        Ikon: MessageSquareQuote,
      },
      { href: "/admin/bantuan", nama: "Bantuan", Ikon: CircleHelp },
    ],
  },
  {
    nama: "Khusus pemilik",
    pemilik: true,
    isi: [
      { href: "/admin/paket", nama: "Paket dan harga", Ikon: Tag },
      { href: "/admin/promo", nama: "Promo", Ikon: BadgePercent },
      { href: "/admin/keuangan", nama: "Keuangan", Ikon: Wallet },
      { href: "/admin/tim", nama: "Tim admin", Ikon: ShieldCheck },
      { href: "/admin/penyimpanan", nama: "Penyimpanan", Ikon: HardDrive },
      { href: "/admin/cadangan", nama: "Cadangan", Ikon: DatabaseBackup },
      { href: "/admin/pengaturan", nama: "Pengaturan", Ikon: Settings },
    ],
  },
];

const BERANDA = ["/admin", "/user", "/"];
export const aktif = (jalur, href) =>
  BERANDA.includes(href) ? jalur === href : jalur.startsWith(href);

// anak: submenu di dalam satu menu
export const ratakan = (isi) => isi.flatMap((m) => [m, ...(m.anak ?? [])]);
export const didalam = (jalur, m) =>
  ratakan([m]).some((x) => aktif(jalur, x.href));

// Halaman chat setinggi layar. Saat obrolannya dibuka di HP, menu bawahnya
// disembunyikan supaya kolom tulisnya dekat dengan papan ketik.
export const setinggiLayar = (jalur) => /^\/(user|admin)\/chat/.test(jalur);
export const obrolan = (jalur) => /^\/(user\/chat|admin\/chat\/)/.test(jalur);

// Studio punya dua tombolnya sendiri di bawah layar HP
export const mengedit = (jalur) =>
  /^\/(user|admin)\/(buat$|undangan\/[^/]+\/edit$)/.test(jalur);

// Halaman yang punya tempat sendiri di menu bawah HP. Sisanya ada di Lainnya.
const UTAMA = ["/admin", "/admin/pesanan", "/admin/undangan"];
export const LAINNYA = "/admin/lainnya";

export const menuLainnya = (peran) =>
  MENU.filter((k) => !k.pemilik || peran === "pemilik").map((k) => ({
    ...k,
    // Di sini submenunya ditulis langsung
    isi: k.isi
      .filter((m) => ![...UTAMA, "/admin/buat"].includes(m.href))
      .flatMap((m) => (m.grup ? m.anak : [m])),
  }));

// Judul dan tujuan tombol kembali di bar atas HP
function barAdmin(jalur) {
  if (jalur.startsWith("/admin/pesanan/"))
    return { judul: "Detail pesanan", kembali: "/admin/pesanan" };
  if (/^\/admin\/undangan\/[^/]+\/edit/.test(jalur))
    return { judul: "Edit undangan", kembali: jalur.replace("/edit", "") };
  if (/^\/admin\/undangan\/[^/]+\/kirim/.test(jalur))
    return { judul: "WA Blast", kembali: jalur.replace("/kirim", "") };
  if (/^\/admin\/undangan\/[^/]+\/booth/.test(jalur))
    return { judul: "RekaBooth", kembali: jalur.replace("/booth", "") };
  if (/^\/admin\/undangan\/[^/]+\/suara/.test(jalur))
    return { judul: "RekaVoice", kembali: jalur.replace("/suara", "") };
  if (/^\/admin\/undangan\/[^/]+\/galeri/.test(jalur))
    return { judul: "GaleryManten", kembali: jalur.replace("/galeri", "") };
  if (jalur.startsWith("/admin/chat/"))
    return { judul: "Chat", kembali: "/admin/chat" };
  if (jalur.startsWith("/admin/undangan/"))
    return { judul: "Detail undangan", kembali: "/admin/undangan" };
  if (jalur === "/admin/rekabooth/coba")
    return { judul: "Coba RekaBooth", kembali: "/admin/rekabooth" };
  if (jalur === LAINNYA) return { judul: "Lainnya" };
  if (jalur === "/admin/profil")
    return { judul: "Profil saya", kembali: LAINNYA };
  const menu = MENU.flatMap((k) => ratakan(k.isi)).find(
    (m) => !m.grup && aktif(jalur, m.href),
  );
  if (UTAMA.includes(menu?.href)) return { judul: menu.nama };
  return {
    judul: menu?.nama ?? "Reka",
    kembali: jalur === "/admin/buat" ? "/admin" : LAINNYA,
  };
}

// ket: penjelasan singkat di menu samping HP, supaya yang baru pertama kali
// membuka langsung tahu isinya
const MENU_PENGGUNA = [
  {
    isi: [
      {
        href: "/user",
        nama: "Dashboard",
        ket: "Halaman utama",
        Ikon: LayoutDashboard,
      },
      {
        // Hanya membuka submenunya, tidak punya halaman sendiri
        href: "/user/undangan",
        grup: true,
        nama: "Undangan",
        ket: "Tema, draf, dan yang aktif",
        Ikon: MailOpen,
        anak: [
          {
            href: "/user/tema",
            nama: "Lihat tema",
            ket: "Contoh semua tema",
            Ikon: Palette,
          },
          {
            href: "/user/buat",
            nama: "Buat undangan",
            ket: "Pilih tema, lalu isi datanya",
            Ikon: SquarePen,
          },
          {
            href: "/user/draf",
            nama: "Draf undangan",
            ket: "Yang belum tayang",
            Ikon: FilePenLine,
          },
          {
            href: "/user/aktif",
            nama: "Undangan aktif",
            ket: "Yang bisa dibuka tamu",
            Ikon: CircleCheckBig,
          },
        ],
      },
      {
        href: "/user/bayar",
        nama: "Keranjang",
        ket: "Tagihan dan pembayaran",
        Ikon: ShoppingBag,
      },
      {
        href: "/user/riwayat",
        nama: "Riwayat pemesanan",
        ket: "Semua pesananmu",
        Ikon: History,
      },
      {
        href: "/user/invoice",
        nama: "Invoice",
        ket: "Bukti lunas, bisa diunduh",
        Ikon: FileText,
      },
    ],
  },
  {
    nama: "Untuk tamu",
    isi: [
      {
        href: "/user/blast",
        nama: "WA Blast",
        ket: "Kirim undangan ke semua tamu",
        Ikon: Megaphone,
      },
      {
        href: "/user/tamu",
        nama: "Tamu",
        ket: "Siapa yang hadir dan ucapannya",
        Ikon: Users,
      },
      {
        href: "/user/booth",
        nama: "RekaBooth",
        ket: "Photobooth di HP tamu",
        Ikon: Aperture,
      },
      {
        href: "/user/suara",
        nama: "RekaVoice",
        ket: "Tamu merekam ucapannya",
        Ikon: Mic,
      },
      {
        href: "/user/galeri",
        nama: "GaleryManten",
        ket: "Kumpulan foto dari HP tamu",
        Ikon: Camera,
      },
    ],
  },
  {
    nama: "Ceritamu",
    isi: [
      {
        href: "/user/testimoni",
        nama: "Testimoni",
        ket: "Foto terbaik, bintang, dan cerita",
        Ikon: MessageSquareQuote,
      },
    ],
  },
  {
    nama: "Bantuan dan akun",
    isi: [
      {
        href: "/user/chat",
        nama: "Chat admin",
        ket: "Tanya apa saja di sini",
        Ikon: MessageCircle,
      },
      {
        href: "/user/cara-pesan",
        nama: "Cara pesan",
        ket: "Panduan langkah demi langkah",
        Ikon: ListChecks,
      },
      {
        href: "/user/bantuan",
        nama: "Bantuan",
        ket: "Jawaban yang sering ditanyakan",
        Ikon: CircleHelp,
      },
      {
        href: "/user/akun",
        nama: "Akun saya",
        ket: "Nama, foto, dan kata sandi",
        Ikon: CircleUser,
      },
    ],
  },
];

function barPengguna(jalur) {
  const satu = /^\/user\/undangan\/[^/]+/.exec(jalur)?.[0];
  if (satu) {
    if (jalur.endsWith("/edit"))
      return { judul: "Edit undangan", kembali: satu };
    if (jalur.endsWith("/booth/bayar"))
      return { judul: "Bayar RekaBooth", kembali: `${satu}/booth` };
    if (jalur.endsWith("/template/bayar"))
      return { judul: "Bayar template", kembali: `${satu}/booth` };
    if (jalur.endsWith("/suara/bayar"))
      return { judul: "Bayar RekaVoice", kembali: `${satu}/suara` };
    if (jalur.endsWith("/galeri/bayar"))
      return { judul: "Bayar GaleryManten", kembali: `${satu}/galeri` };
    if (jalur.endsWith("/galeri"))
      return { judul: "GaleryManten", kembali: satu };
    if (jalur.endsWith("/suara")) return { judul: "RekaVoice", kembali: satu };
    if (jalur.endsWith("/booth")) return { judul: "RekaBooth", kembali: satu };
    if (jalur.endsWith("/bayar"))
      return { judul: "Checkout", kembali: "/user/bayar" };
    return { judul: "Detail undangan", kembali: "/user" };
  }
  const daftar = {
    "/user/tema": "Lihat tema",
    "/user/draf": "Draf undangan",
    "/user/aktif": "Undangan aktif",
    "/user/testimoni": "Testimoni",
    "/user/riwayat": "Riwayat pemesanan",
    "/user/invoice": "Invoice",
  }[jalur];
  if (daftar) return { judul: daftar, kembali: "/user" };
  if (jalur === "/user/booth") return { judul: "RekaBooth", kembali: "/user" };
  if (jalur === "/user/suara") return { judul: "RekaVoice", kembali: "/user" };
  if (jalur === "/user/galeri")
    return { judul: "GaleryManten", kembali: "/user" };
  if (jalur === "/user/blast") return { judul: "WA Blast", kembali: "/user" };
  if (jalur === "/user/buat")
    return { judul: "Buat undangan", kembali: "/user" };
  if (jalur === "/user/chat") return { judul: "Chat admin", kembali: "/user" };
  if (jalur === "/user/cara-pesan")
    return { judul: "Cara pesan", kembali: "/user" };
  if (jalur === "/user/bantuan") return { judul: "Bantuan", kembali: "/user" };
  const menu = MENU_PENGGUNA.flatMap((k) => k.isi).find((m) =>
    aktif(jalur, m.href),
  );
  return { judul: menu?.judul ?? menu?.nama ?? "Reka" };
}

const ambilTab = (menu, ...href) =>
  href.map((h) => menu.flatMap((k) => k.isi).find((m) => m.href === h));

// Khusus pemilik, dipasang di menu akun
export const PENGATURAN = {
  href: "/admin/pengaturan",
  nama: "Pengaturan",
  Ikon: Settings,
};

// Dua bagian aplikasi memakai kerangka yang sama, isinya berbeda
export const AREA = {
  admin: {
    label: "Menu admin",
    beranda: "/admin",
    akun: "/admin/profil",
    chat: "/admin/chat",
    buat: "/admin/buat",
    menu: MENU,
    barAtas: barAdmin,
    tab: ambilTab(MENU, "/admin", "/admin/pesanan", "/admin/undangan"),
  },
  pengguna: {
    label: "Menu",
    beranda: "/user",
    akun: "/user/akun",
    chat: "/user/chat",
    buat: "/user/buat",
    menu: MENU_PENGGUNA,
    barAtas: barPengguna,
    tab: ambilTab(MENU_PENGGUNA, "/user", "/user/tamu", "/user/bayar"),
  },
};
