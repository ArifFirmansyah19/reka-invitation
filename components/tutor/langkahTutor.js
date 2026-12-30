// Jalur mode tutor di halaman depan. sasaran: bagian yang disorot, boleh lebih
// dari satu. sisi: tempat Oyen berdiri. aksi dijalankan setelah halamannya
// sampai, dan berhenti sendiri kalau pengunjung pindah langkah.
export const langkahTutor = (kata) => [
  {
    id: "sapa",
    sisi: "tengah",
    pose: "lambai",
    teks: kata(
      "Halo! Aku Oyen, pemandu di Reka. Yuk keliling! Bingung? Tanya aku. Gemas? Colek saja.",
      "Hi! I'm Oyen, your Reka guide. Lost? Ask me. Feeling playful? Give me a poke!",
    ),
  },
  {
    id: "roda",
    sasaran: ["[data-tutor=roda]"],
    sisi: "kiri",
    pose: "tunjuk",
    teks: kata(
      "Ini roda tema. Geser untuk melihat sampulnya satu per satu.",
      "This is the theme wheel. Swipe to flip through the covers.",
    ),
    aksi: async ({ tunggu, tombol }) => {
      for (let i = 0; i < 2; i++) {
        await tunggu(1300);
        tombol("[data-tutor=roda] [role=slider]", "ArrowRight");
      }
    },
  },
  {
    id: "contoh",
    sasaran: ["[data-tutor=contoh]"],
    sisi: "kanan",
    pose: "tunjuk",
    teks: kata(
      "Begini undangan yang dibuka tamumu. Nanti coba buka dan gulir, ya.",
      "This is what your guests open. Try scrolling through it later.",
    ),
  },
  {
    id: "tema",
    sasaran: ["#tema ul"],
    sisi: "kiri",
    pose: "jelaskan",
    teks: kata(
      "Suka yang adat, floral, atau minimalis? Tekan salah satu untuk melihat semua temanya.",
      "Traditional, floral, or minimalist? Tap one to see all its themes.",
    ),
  },
  {
    id: "nama",
    sasaran: ["[data-tutor=pilih-tema]", "[data-tutor=nama]"],
    sisi: "kanan",
    pose: "ketik",
    teks: kata(
      "Aku ketik nama kalian di sini, ya. Lihat, semua sampulnya ikut berubah!",
      "Let me type some names here. See? Every cover changes with them!",
    ),
    aksi: async ({ tunggu, peraga, pose }) => {
      await tunggu(500);
      const [a, b] = ["Sinta", "Bagas"];
      for (let i = 0; i <= a.length; i++) {
        peraga({ wanita: a.slice(0, i), pria: "" });
        await tunggu(150);
      }
      for (let i = 1; i <= b.length; i++) {
        peraga({ wanita: a, pria: b.slice(0, i) });
        await tunggu(150);
      }
      pose("sorak");
      await tunggu(1500);
      pose("jelaskan");
    },
  },
  {
    id: "ganti",
    sasaran: ["[data-tutor=pilih-tema]", "[data-tutor=nama]"],
    sisi: "kiri",
    pose: "tunjuk",
    teks: kata(
      "Ganti tema? Tinggal tekan sampulnya. Isianmu ikut pindah, tidak perlu mengetik ulang.",
      "Another theme? Just tap a cover. Your details move along, no retyping.",
    ),
    aksi: async ({ tunggu, tema }) => {
      for (let i = 1; i <= 3; i++) {
        await tunggu(1500);
        tema(i);
      }
    },
  },
  {
    id: "simpan",
    sasaran: ["[data-tutor=simpan]"],
    sisi: "kanan",
    pose: "tunjuk",
    teks: kata(
      "Sudah cocok? Tekan Simpan draf. Datamu cuma disimpan di perangkatmu.",
      "Happy with it? Tap Save draft. It stays only on your device.",
    ),
  },
  {
    id: "cara",
    sasaran: ["#cara"],
    sisi: "kiri",
    pose: "jelaskan",
    teks: kata(
      "Boleh isi sendiri, boleh juga dibuatkan admin. Dua-duanya bisa di semua paket.",
      "Do it yourself, or let our team build it. Both work in every package.",
    ),
  },
  {
    id: "booth",
    sasaran: ["[data-tutor=strip]"],
    sisi: "kiri",
    pose: "sorak",
    teks: kata(
      "Cekrek! Ini RekaBooth, photobooth di HP tamu. Fotonya masuk ke Google Drive kamu.",
      "Snap! This is RekaBooth, a photobooth on your guests' phones, saved to your Drive.",
    ),
    aksi: async ({ tunggu, tekan, pose }) => {
      await tunggu(400);
      tekan("[data-tutor=jepret]");
      await tunggu(2200);
      pose("tunjuk");
    },
  },
  {
    id: "harga",
    sasaran: ["#harga table", "#harga ul"],
    sisi: "kanan",
    pose: "bendera",
    teks: kata(
      "Pilih paket sesuai kebutuhanmu. Sekali bayar, bukan langganan.",
      "Pick the package you need. Pay once, no subscription.",
    ),
  },
  {
    id: "pesan",
    sasaran: ["[data-tutor=pesan]"],
    sisi: "kanan",
    pose: "tunjuk",
    teks: kata(
      "Mau pesan? Tekan Pesan tema ini, daftar, lalu checkout di Keranjang. Setelah lunas, tinggal ditayangkan.",
      "Ready? Tap Order this theme, sign up, and check out. Once paid, just publish it.",
    ),
  },
  {
    id: "akhir",
    sisi: "tengah",
    pose: "sorak",
    teks: kata(
      "Selesai! Lanjut sebar undanganmu lewat WhatsApp. Kalau lupa caranya, buka Cara pesan, ya.",
      "All done! Then share it on WhatsApp. Forgot a step? Open How it works.",
    ),
  },
];
