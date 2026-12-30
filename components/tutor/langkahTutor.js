// Jalur mode tutor di halaman depan. sasaran: bagian yang disorot, boleh lebih
// dari satu. tempat: pilihan tempat Oyen, diacak tiap kali: sisi layar, lalu
// "atas" kalau dia naik awan. gaya: topi, kacamata, atau keduanya. aksi dijalankan setelah halamannya
// sampai, dan berhenti sendiri kalau pengunjung pindah langkah.
export const langkahTutor = (kata) => [
  {
    id: "sapa",
    nama: kata("Kenalan", "Say hi"),
    tempat: ["tengah", "kiri atas", "kanan"],
    pose: "lambai",
    teks: kata(
      "Halo! Aku Oyen, pemandu di Reka. Yuk keliling! Bingung? Tanya aku. Gemas? Colek saja.",
      "Hi! I'm Oyen, your Reka guide. Lost? Ask me. Feeling playful? Give me a poke!",
    ),
  },
  {
    id: "roda",
    nama: kata("Roda tema", "Theme wheel"),
    sasaran: ["[data-tutor=roda]"],
    tempat: ["kiri", "kanan atas"],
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
    nama: kata("Contoh undangan", "Sample invitation"),
    sasaran: ["[data-tutor=contoh]"],
    tempat: ["kanan", "kiri atas", "kiri"],
    pose: "tunjuk",
    teks: kata(
      "Begini undangan yang dibuka tamumu. Nanti coba buka dan gulir, ya.",
      "This is what your guests open. Try scrolling through it later.",
    ),
  },
  {
    id: "tema",
    nama: kata("Pilih suasana", "Pick a mood"),
    sasaran: ["#tema ul"],
    tempat: ["tengah", "kiri atas", "kanan atas"],
    gaya: "topi",
    pose: "jelaskan",
    teks: kata(
      "Suka yang adat, floral, atau minimalis? Tekan salah satu untuk melihat semua temanya.",
      "Traditional, floral, or minimalist? Tap one to see all its themes.",
    ),
  },
  {
    id: "nama",
    nama: kata("Isi nama", "Your names"),
    sasaran: ["[data-tutor=pilih-tema]", "[data-tutor=nama]"],
    tempat: ["kanan", "kiri"],
    pose: "ketik",
    teks: kata(
      "Aku ketik namamu di sini, ya. Lihat, semua sampulnya ikut berubah!",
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
    nama: kata("Ganti tema", "Switch themes"),
    sasaran: ["[data-tutor=pilih-tema]", "[data-tutor=nama]"],
    tempat: ["kiri", "tengah", "kanan atas"],
    gaya: "kacamata",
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
    nama: kata("Simpan draf", "Save a draft"),
    sasaran: ["[data-tutor=simpan]"],
    tempat: ["kanan atas", "kiri", "tengah"],
    pose: "tunjuk",
    teks: kata(
      "Sudah cocok? Tekan Simpan draf. Datamu cuma disimpan di perangkatmu.",
      "Happy with it? Tap Save draft. It stays only on your device.",
    ),
  },
  {
    id: "cara",
    nama: kata("Isi sendiri atau admin", "You or our team"),
    sasaran: ["#cara"],
    tempat: ["kiri atas", "kanan", "tengah"],
    pose: "jelaskan",
    teks: kata(
      "Boleh isi sendiri, boleh juga dibuatkan admin. Dua-duanya bisa di semua paket.",
      "Do it yourself, or let our team build it. Both work in every package.",
    ),
  },
  {
    id: "booth",
    nama: kata("RekaBooth", "RekaBooth"),
    sasaran: ["[data-tutor=strip]"],
    tempat: ["kiri", "kanan atas"],
    gaya: "kacamata",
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
    nama: kata("Harga", "Pricing"),
    sasaran: ["#harga table", "#harga ul"],
    tempat: ["kanan", "tengah", "kiri atas"],
    pose: "bendera",
    teks: kata(
      "Pilih paket sesuai kebutuhanmu. Sekali bayar, bukan langganan.",
      "Pick the package you need. Pay once, no subscription.",
    ),
  },
  {
    id: "pesan",
    nama: kata("Pesan dan bayar", "Order and pay"),
    sasaran: ["[data-tutor=pesan]"],
    tempat: ["kanan", "kiri atas", "tengah atas"],
    gaya: "topi",
    pose: "tunjuk",
    teks: kata(
      "Mau pesan? Tekan Pesan tema ini, daftar, lalu checkout di Keranjang. Setelah lunas, tinggal ditayangkan.",
      "Ready? Tap Order this theme, sign up, and check out. Once paid, just publish it.",
    ),
  },
  {
    id: "akhir",
    nama: kata("Selesai", "All done"),
    tempat: ["tengah atas", "kiri", "kanan atas"],
    gaya: "topi kacamata",
    pose: "sorak",
    teks: kata(
      "Selesai! Lanjut sebar undanganmu lewat WhatsApp. Kalau lupa caranya, buka Cara pesan, ya.",
      "All done! Then share it on WhatsApp. Forgot a step? Open How it works.",
    ),
  },
];
