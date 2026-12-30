// Lima pertanyaan di halaman depan versi bahasa Inggris. Isinya mengikuti
// lib/bantuan.js, jadi kalau yang di sana berubah, sesuaikan juga di sini.
const gabung = (daftar) =>
  daftar.length < 2
    ? daftar.join("")
    : `${daftar.slice(0, -1).join(", ")} and ${daftar.at(-1)}`;

export function tanyaInggris(paket) {
  const dibuatkan = paket.filter((p) => p.dibuatkan_admin);
  return [
    {
      id: "cara-bayar",
      tanya: "How does it go from payment to a live invitation?",
      langkah: [
        "Open your invitation and tap Bayar (Pay).",
        "Transfer to one of the accounts or the QRIS shown there.",
        "Upload the receipt and send it to our team.",
        "Once it is confirmed, publish your invitation and share the link.",
      ],
    },
    {
      id: "coba-tema",
      tanya: "Can I fill it in once and try every theme?",
      teks: [
        "Yes. Your names, photos, events, and story are kept apart from the theme, so you never type them twice.",
      ],
    },
    dibuatkan.length && {
      id: "dibuatkan",
      tanya: "Can your team make it for me?",
      teks: [
        `Yes, ${dibuatkan.length === paket.length ? "in every package" : `in the ${gabung(dibuatkan.map((p) => p.nama))} packages`}. It includes ${gabung(dibuatkan.map((p) => `${p.revisi} revisions for ${p.nama}`))}.`,
      ],
    },
    {
      id: "masa-aktif",
      tanya: "How long does the invitation stay online?",
      teks: [
        `${paket.map((p) => `${p.nama} ${p.masa_aktif_bulan} months`).join(", ")}. The count starts when the invitation first goes live, not when you pay.`,
      ],
    },
    {
      id: "wa",
      tanya: "How do I send it to many guests on WhatsApp?",
      teks: [
        "Upload your guest list from Excel or add names one by one. Each message is prepared with the guest's name and link, and you tap send from your own WhatsApp.",
      ],
    },
  ].filter(Boolean);
}
