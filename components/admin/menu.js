import {
  FileText,
  LayoutDashboard,
  MailOpen,
  Music,
  Palette,
  ReceiptText,
  Settings,
  ShieldCheck,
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
      { href: "/admin/pesanan", nama: "Pesanan", Ikon: ReceiptText },
      { href: "/admin/buat", nama: "Buat undangan", Ikon: SquarePen },
      { href: "/admin/undangan", nama: "Undangan", Ikon: MailOpen },
      { href: "/admin/invoice", nama: "Invoice", Ikon: FileText },
      { href: "/admin/pelanggan", nama: "Pelanggan", Ikon: Users },
    ],
  },
  {
    nama: "Isi website",
    isi: [
      { href: "/admin/tema", nama: "Tema", Ikon: Palette },
      { href: "/admin/musik", nama: "Musik", Ikon: Music },
    ],
  },
  {
    nama: "Khusus pemilik",
    pemilik: true,
    isi: [
      { href: "/admin/paket", nama: "Paket", Ikon: Tag },
      { href: "/admin/keuangan", nama: "Keuangan", Ikon: Wallet },
      { href: "/admin/tim", nama: "Tim admin", Ikon: ShieldCheck },
      { href: "/admin/pengaturan", nama: "Pengaturan", Ikon: Settings },
    ],
  },
];

export const aktif = (jalur, href) =>
  href === "/admin" ? jalur === href : jalur.startsWith(href);

// Halaman yang punya tempat sendiri di menu bawah HP. Sisanya ada di Lainnya.
const UTAMA = ["/admin", "/admin/pesanan", "/admin/undangan"];
export const LAINNYA = "/admin/lainnya";

export const menuLainnya = (peran) =>
  MENU.filter((k) => !k.pemilik || peran === "pemilik").map((k) => ({
    ...k,
    isi: k.isi.filter((m) => ![...UTAMA, "/admin/buat"].includes(m.href)),
  }));

// Judul dan tujuan tombol kembali di bar atas HP
export function barAtas(jalur) {
  if (jalur.startsWith("/admin/pesanan/"))
    return { judul: "Detail pesanan", kembali: "/admin/pesanan" };
  if (jalur.startsWith("/admin/undangan/"))
    return { judul: "Detail undangan", kembali: "/admin/undangan" };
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
