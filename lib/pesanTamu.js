import { uraiTanggal } from "./tanggal";

// {nama} dan {link} diganti otomatis untuk tiap tamu
export const pesanBawaan = (u) => `Kepada Yth.
{nama}

Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami.

${u.wanita} & ${u.pria}
${uraiTanggal(u.tanggal_acara).panjang}

Undangan lengkapnya bisa dibuka di sini:
{link}

Terima kasih atas doa dan kehadirannya.`;

export const tautanTamu = (alamat, nama) =>
  `${alamat}?${new URLSearchParams({ untuk: nama })}`;

export const isiPesan = (pesan, nama, alamat) =>
  pesan
    .replaceAll("{nama}", () => nama)
    .replaceAll("{link}", () => tautanTamu(alamat, nama));

// Di laptop langsung ke WhatsApp Web, di HP ke aplikasinya
export function bukaWhatsApp(nomor, pesan) {
  const hp = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const teks = encodeURIComponent(pesan);
  const url = hp
    ? `https://wa.me/${nomor}?text=${teks}`
    : `https://web.whatsapp.com/send?phone=${nomor}&text=${teks}`;
  return window.open(url, "reka-whatsapp");
}
