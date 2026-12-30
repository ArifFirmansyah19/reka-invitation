import { uraiTanggal } from "./tanggal";

// Diganti otomatis untuk tiap tamu saat pesannya dikirim
export const NILAI = [
  ["{nama}", "Nama tamu"],
  ["{link}", "Link undangan tamu itu"],
  ["{pasangan}", "Nama mempelai"],
  ["{tanggal}", "Tanggal acara"],
];

export const pesanBawaan = () => `Kepada Yth.
{nama}

Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami.

{pasangan}
{tanggal}

Undangan lengkapnya bisa dibuka di sini:
{link}

Terima kasih atas doa dan kehadirannya.`;

export const tautanTamu = (alamat, nama) =>
  `${alamat}?${new URLSearchParams({ untuk: nama })}`;

export function isiPesan(pesan, { u, alamat, nama }) {
  const nilai = {
    nama,
    link: tautanTamu(alamat, nama),
    pasangan: `${u.wanita} & ${u.pria}`,
    tanggal: uraiTanggal(u.tanggal_acara).panjang,
  };
  return pesan.replace(
    /\{(nama|link|pasangan|tanggal)\}/g,
    (_, kunci) => nilai[kunci],
  );
}

// Hari terakhir data tamu disimpan: sehari sesudah acara. Setelah itu database
// menghapusnya sendiri tiap dini hari.
export const terakhirTamu = (tanggal) =>
  new Date(Date.parse(tanggal) + 86400000).toISOString().slice(0, 10);

// Di laptop langsung ke WhatsApp Web, di HP ke aplikasinya
export function bukaWhatsApp(nomor, pesan) {
  const hp = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const teks = encodeURIComponent(pesan);
  const url = hp
    ? `https://wa.me/${nomor}?text=${teks}`
    : `https://web.whatsapp.com/send?phone=${nomor}&text=${teks}`;
  return window.open(url, "reka-whatsapp");
}
