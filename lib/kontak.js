// Isi nomor WhatsApp dengan format 62, tanpa tanda + atau spasi.
// Contoh: "6281234567890". Selama kosong, tombol WhatsApp tidak ditampilkan.
export const ADMIN = [
  { nama: "Admin 1", whatsapp: "" },
  { nama: "Admin 2", whatsapp: "" },
];

export const tautanWhatsApp = (
  nomor,
  pesan = "Halo, saya mau tanya undangan.",
) =>
  nomor ? `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}` : null;

// Tanpa nomor: WhatsApp terbuka, lalu penerimanya dipilih di sana
export const bagikanWhatsApp = (nomor, pesan) =>
  `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
