import {
  Aperture,
  Camera,
  BadgePercent,
  Banknote,
  Bell,
  CircleHelp,
  CircleUser,
  DatabaseBackup,
  FileText,
  Images,
  LayoutDashboard,
  ListChecks,
  MailOpen,
  Megaphone,
  Menu,
  MessageCircle,
  MessageSquareQuote,
  Music,
  Palette,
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
      { href: "/admin/undangan", nama: "Undangan", Ikon: MailOpen },
      { href: "/admin/pembayaran", nama: "Pembayaran", Ikon: Banknote },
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
      { href: "/admin/konten", nama: "Konten Instagram", Ikon: Images },
      { href: "/admin/testimoni", nama: "Testimoni", Ikon: MessageSquareQuote },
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
      { href: "/admin/cadangan", nama: "Cadangan", Ikon: DatabaseBackup },
      { href: "/admin/pengaturan", nama: "Pengaturan", Ikon: Settings },
    ],
  },
];

const BERANDA = ["/admin", "/user"];
export const aktif = (jalur, href) =>
  BERANDA.includes(href) ? jalur === href : jalur.startsWith(href);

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
    isi: k.isi.filter((m) => ![...UTAMA, "/admin/buat"].includes(m.href)),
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
  const menu = MENU.flatMap((k) => k.isi).find((m) => aktif(jalur, m.href));
  if (UTAMA.includes(menu?.href)) return { judul: menu.nama };
  return {
    judul: menu?.nama ?? "Reka",
    kembali: jalur === "/admin/buat" ? "/admin" : LAINNYA,
  };
}

const MENU_PENGGUNA = [
  {
    isi: [
      {
        href: "/user",
        nama: "Undangan saya",
        pendek: "Undangan",
        Ikon: MailOpen,
      },
      { href: "/user/blast", nama: "WA Blast", Ikon: Megaphone },
      {
        href: "/user/tamu",
        nama: "Tamu",
        Ikon: Users,
      },
      { href: "/user/booth", nama: "RekaBooth", Ikon: Aperture },
      { href: "/user/buat", nama: "Buat undangan", Ikon: SquarePen },
      {
        href: "/user/bayar",
        nama: "Keranjang",
        Ikon: ShoppingBag,
      },
      { href: "/user/chat", nama: "Chat admin", Ikon: MessageCircle },
      {
        href: "/user/akun",
        nama: "Akun saya",
        pendek: "Akun",
        Ikon: CircleUser,
      },
      { href: "/user/cara-pesan", nama: "Cara pesan", Ikon: ListChecks },
      { href: "/user/bantuan", nama: "Bantuan", Ikon: CircleHelp },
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
    return { judul: "Atur undangan", kembali: "/user" };
  }
  if (jalur === "/user/booth") return { judul: "RekaBooth", kembali: "/user" };
  if (jalur === "/user/blast") return { judul: "WA Blast", kembali: "/user" };
  if (jalur === "/user/buat")
    return { judul: "Buat undangan", kembali: "/user" };
  if (jalur === "/user/chat") return { judul: "Chat admin", kembali: "/user" };
  if (jalur === "/user/cara-pesan")
    return { judul: "Cara pesan", kembali: "/user/akun" };
  if (jalur === "/user/bantuan")
    return { judul: "Bantuan", kembali: "/user/akun" };
  return {
    judul:
      MENU_PENGGUNA[0].isi.find((m) => aktif(jalur, m.href))?.nama ?? "Reka",
  };
}

const ambilTab = (menu, ...href) =>
  href.map((h) => menu.flatMap((k) => k.isi).find((m) => m.href === h));

// Dua bagian aplikasi memakai kerangka yang sama, isinya berbeda
export const AREA = {
  admin: {
    label: "Menu admin",
    lintas: { href: "/user", nama: "Halaman pengguna" },
    beranda: "/admin",
    akun: "/admin/profil",
    chat: "/admin/chat",
    buat: "/admin/buat",
    menu: MENU,
    barAtas: barAdmin,
    tab: [
      ...ambilTab(MENU, "/admin", "/admin/pesanan", "/admin/undangan"),
      { href: LAINNYA, nama: "Lainnya", Ikon: Menu },
    ],
  },
  pengguna: {
    label: "Menu",
    lintas: { href: "/admin", nama: "Halaman admin" },
    beranda: "/user",
    akun: "/user/akun",
    chat: "/user/chat",
    buat: "/user/buat",
    menu: MENU_PENGGUNA,
    barAtas: barPengguna,
    tab: ambilTab(
      MENU_PENGGUNA,
      "/user",
      "/user/tamu",
      "/user/bayar",
      "/user/akun",
    ),
  },
};
