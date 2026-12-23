// Desain dan isi awal tema. Nama, cerita, warna, dan lagu yang tampil di website
// diubah admin lewat menu Tema, dan menggantikan nilai di sini.
// mempelai berisi foto wanita dulu, lalu pria.
// wajah: posisi foto supaya wajahnya terlihat di kotak pendek (halaman masuk HP).
// Menambah tema: tambahkan entri di TEMA (video = id lagu YouTube untuk demo),
// lalu buat sampulnya di
// components/landing/Sampul.jsx dengan id yang sama.

const foto = (nama, posisi) => `url("/foto/${nama}.webp") ${posisi}`;

export const TEMA = [
  {
    // susunan "penuh": foto memenuhi layar, lihat components/undangan/Penuh.jsx
    id: "ronce",
    nama: "Ronce",
    susunan: "penuh",
    lagu: "canon",
    video: "BqFEtDsTUrQ",
    cerita:
      "Fotomu memenuhi layar dari awal sampai akhir, dan untaian melati di tepi kiri terus memanjang selama tamu menggulir. Namamu ditulis besar di bawah foto, seperti judul film.",
    cocok:
      "Pasangan yang punya foto prewedding bagus dan ingin fotonya jadi pusat perhatian.",
    kategori: "Elegan",
    gelap: "#23281F",
    aksen: "#F4EBC6",
    font: "var(--font-bodoni), serif",
    ukuranNama: 46,
    foto: foto("siger", "54% 40% / cover"),
    mempelai: [
      foto("siger", "62% 60% / auto 185%"),
      foto("siger", "36% 50% / auto 185%"),
    ],
    wajah: "50% 46%",
    galeri: [
      foto("siger", "70% 100% / auto 190%"),
      foto("siger", "56% 66% / auto 215%"),
      foto("siger", "40% 78% / auto 170%"),
    ],
  },
  {
    // susunan "kayon": pembuka wayang dan foto dalam gebyok, lihat Kayon.jsx.
    // Ornamennya dibuat dari seni/kayon.js. Fotonya dari Pexels, bebas dipakai.
    id: "kayon",
    nama: "Kayon",
    susunan: "kayon",
    lagu: "melati",
    video: "BqFEtDsTUrQ",
    cerita:
      "Undangan dibuka seperti pertunjukan wayang: dua gunungan bergeser, lalu fotomu muncul di dalam gebyok ukir. Di akhir, gunungannya bertemu lagi, tanda ceritanya sudah lengkap.",
    cocok:
      "Pernikahan adat Jawa, dari akad di rumah sampai resepsi di pendapa.",
    kategori: "Adat",
    asal: "Adat Jawa",
    gelap: "#2F1B12",
    aksen: "#E9C98F",
    font: "var(--font-cormorant), serif",
    ukuranNama: 48,
    foto: foto("jawa", "50% 20% / cover"),
    mempelai: [
      foto("jawa", "73% 24% / auto 200%"),
      foto("jawa", "23% 7% / auto 200%"),
    ],
    wajah: "50% 14%",
    galeri: [
      foto("pendapa", "50% 100% / auto 175%"),
      foto("pendapa", "50% 0% / auto 130%"),
    ],
  },
  {
    // susunan "regol": pintu gebyok yang berputar 3D, lihat Regol.jsx.
    // Gambarnya dibuat dari seni/jawa.js, begitu juga tema Taman Sari.
    id: "regol",
    nama: "Regol",
    susunan: "regol",
    lagu: "melati",
    video: "BqFEtDsTUrQ",
    cerita:
      "Pintu gebyok hijau berukir emas terbuka pelan, lalu tamu seperti berjalan masuk ke acaramu. Mawar merah merambat di lengkungnya, dan di akhir undangan pintunya menutup lagi.",
    cocok: "Resepsi adat Jawa yang megah, di gedung maupun di pendapa.",
    kategori: "Adat",
    asal: "Adat Jawa",
    gelap: "#0F2C23",
    aksen: "#EBC777",
    font: "var(--font-gilda), serif",
    ukuranNama: 44,
    foto: foto("jawa", "50% 20% / cover"),
    mempelai: [
      foto("jawa", "73% 24% / auto 200%"),
      foto("jawa", "23% 7% / auto 200%"),
    ],
    wajah: "50% 14%",
    galeri: [
      foto("pendapa", "50% 0% / auto 130%"),
      foto("pendapa", "50% 100% / auto 175%"),
    ],
  },
  {
    // susunan "tamansari": pemandangan berlapis, lihat TamanSari.jsx
    id: "tamansari",
    nama: "Taman Sari",
    susunan: "tamansari",
    lagu: "berdua",
    video: "7lrj5eSaf4g",
    cerita:
      "Taman Jawa seperti lukisan lama: joglo di bawah dua beringin, sepasang kijang kencana, dan bunga di tepi. Pohon dan bunganya bergeser saat digulir, jadi tamannya terasa dalam.",
    cocok:
      "Pesta kebun, halaman rumah joglo, dan pasangan yang suka gaya klasik.",
    kategori: "Adat",
    asal: "Adat Jawa",
    gelap: "#2E443A",
    aksen: "#F3D9AC",
    font: "var(--font-pinyon), cursive",
    ukuranNama: 54,
    foto: foto("rimba", "50% 55% / cover"),
    mempelai: [
      foto("rimba", "96% 46% / 240%"),
      foto("rimba", "36% 44% / 240%"),
    ],
    wajah: "50% 48%",
    galeri: [foto("rimba", "36% 44% / 240%"), foto("rimba", "96% 46% / 240%")],
  },
  {
    id: "bunga",
    nama: "Bunga",
    lagu: "canon",
    video: "j1xQzsrorVQ",
    cerita:
      "Rangkaian bunga merah muda membingkai fotomu dalam lengkung seperti gerbang pelaminan. Nama ditulis dengan huruf sambung yang lembut, dan kelopak berjatuhan saat undangan dibuka.",
    cocok: "Pesta di gedung atau taman dengan dekorasi bunga segar.",
    kategori: "Floral",
    gelap: "#8C1D3F",
    aksen: "#FFC7D1",
    font: "var(--font-pinyon), cursive",
    ukuranNama: 52,
    foto: foto("bunga", "45% 6% / cover"),
    mempelai: [foto("bunga", "62% 14% / 230%"), foto("bunga", "22% 9% / 320%")],
    wajah: "50% 8%",
    galeri: [foto("bunga", "38% 12% / 250%"), foto("bunga", "62% 14% / 230%")],
    kelopak: "#FFB3C4",
  },
  {
    id: "sunyi",
    nama: "Sunyi",
    lagu: "disampingmu",
    video: "8qfift1J6c8",
    cerita:
      "Satu foto, dua nama, dan ruang kosong yang tenang. Tidak ada hiasan, jadi perhatian tamu langsung ke kamu dan pasangan.",
    cocok: "Akad kecil, pesta keluarga, dan pasangan yang suka gaya sederhana.",
    kategori: "Minimalis",
    gelap: "#2B2927",
    aksen: "#E9E6E2",
    font: "var(--font-jakarta), sans-serif",
    ukuranNama: 38,
    foto: foto("sunyi", "50% 45% / cover"),
    mempelai: [
      foto("sunyi", "72% 24% / 330%"),
      foto("sunyi", "34% 36% / 330%"),
    ],
    wajah: "50% 32%",
    galeri: [foto("sunyi", "34% 36% / 330%"), foto("sunyi", "72% 24% / 330%")],
  },
  {
    id: "bali",
    nama: "Payas Agung",
    lagu: "melati",
    video: "BqFEtDsTUrQ",
    cerita:
      "Ungu tua dan emas mengikuti warna busana Payas Agung. Deret wajik emas memisahkan foto dan nama seperti tepi kain.",
    cocok: "Pernikahan adat Bali, atau resepsi dengan busana Payas Agung.",
    kategori: "Adat",
    asal: "Adat Bali",
    gelap: "#6B1546",
    aksen: "#F7BE4B",
    font: "var(--font-gloock), serif",
    ukuranNama: 40,
    foto: foto("bali", "50% 26% / cover"),
    mempelai: [foto("bali", "82% 20% / 210%"), foto("bali", "22% 34% / 230%")],
    wajah: "50% 22%",
    galeri: [foto("bali", "22% 34% / 230%"), foto("bali", "82% 20% / 210%")],
  },
  {
    id: "rilis",
    nama: "Rilisan Baru",
    lagu: "harimanis",
    video: "2Vv-BfVoq4g",
    cerita:
      "Undangan yang terlihat seperti lagu baru rilis: foto jadi sampul album, tanggal nikah jadi tanggal rilis.",
    cocok:
      "Pasangan yang ketemu lewat konser, playlist, atau sama-sama anak musik.",
    kategori: "Zaman now",
    gelap: "#3A2A86",
    aksen: "#FF9E5E",
    font: "var(--font-unbounded), sans-serif",
    ukuranNama: 30,
    foto: foto("kstudio", "50% 12% / cover"),
    mempelai: [
      foto("kstudio", "80% 14% / 260%"),
      foto("kstudio", "27% 4% / 260%"),
    ],
    wajah: "50% 6%",
    galeri: [
      foto("kstudio", "80% 14% / 260%"),
      foto("kstudio", "27% 4% / 260%"),
    ],
  },
  {
    id: "rimba",
    nama: "Rimba",
    lagu: "berdua",
    video: "7lrj5eSaf4g",
    cerita:
      "Hijau hutan dengan huruf miring klasik di atas foto luar ruang. Daun berjatuhan pelan saat undangan dibuka.",
    cocok: "Pesta kebun, villa, dan pernikahan di alam terbuka.",
    kategori: "Nature",
    gelap: "#17301F",
    aksen: "#F4EBD9",
    font: "var(--font-bodoni), serif",
    ukuranNama: 42,
    foto: foto("rimba", "50% 55% / cover"),
    mempelai: [
      foto("rimba", "96% 46% / 240%"),
      foto("rimba", "36% 44% / 240%"),
    ],
    wajah: "50% 48%",
    galeri: [foto("rimba", "36% 44% / 240%"), foto("rimba", "96% 46% / 240%")],
    kelopak: "#8DB27C",
  },
  {
    id: "komik",
    nama: "Episode Terakhir",
    lagu: "harimanis",
    video: "1q_t6RNuH8c",
    cerita:
      "Halaman komik dengan panel hitam putih dan judul kuning besar. Ceritanya sampai di episode terakhir: sah!",
    cocok:
      "Pasangan pencinta manga dan anime yang mau undangannya bikin senyum.",
    kategori: "Anime",
    gelap: "#1B2A9C",
    aksen: "#FFD400",
    font: "var(--font-bangers), sans-serif",
    ukuranNama: 46,
    foto: foto("kstudio", "50% 12% / cover"),
    mempelai: [
      foto("kstudio", "80% 14% / 260%"),
      foto("kstudio", "27% 4% / 260%"),
    ],
    wajah: "50% 6%",
    galeri: [
      foto("kstudio", "27% 4% / 260%"),
      foto("kstudio", "80% 14% / 260%"),
    ],
  },
  {
    id: "siger",
    nama: "Siger",
    lagu: "melati",
    video: "ZeFpigRaXbI",
    cerita:
      "Warna gading dan emas yang tenang, dengan foto mempelai bersiger sebagai pusatnya.",
    cocok: "Pernikahan adat Sunda, dari akad sampai resepsi.",
    kategori: "Adat",
    asal: "Adat Sunda",
    gelap: "#5B4A28",
    aksen: "#F2DFA9",
    font: "var(--font-gilda), serif",
    ukuranNama: 40,
    foto: foto("siger", "50% 55% / cover"),
    mempelai: [
      foto("siger", "72% 42% / 220%"),
      foto("siger", "26% 42% / 330%"),
    ],
    wajah: "50% 47%",
    galeri: [foto("siger", "38% 45% / 260%"), foto("siger", "72% 42% / 220%")],
  },
  {
    id: "loket",
    nama: "Loket",
    lagu: "selamanya",
    video: "jia3fhBQ8qI",
    cerita:
      "Undangan berbentuk tiket masuk, lengkap dengan garis sobek dan kode batang. Namamu dan pasangan jadi bintang utamanya.",
    cocok: "Resepsi santai, pesta malam, dan pasangan yang suka nonton.",
    kategori: "Zaman now",
    gelap: "#1F1B1D",
    aksen: "#FFC93C",
    font: "var(--font-anton), sans-serif",
    ukuranNama: 46,
    foto: foto("kstudio", "50% 12% / cover"),
    mempelai: [
      foto("kstudio", "80% 14% / 260%"),
      foto("kstudio", "27% 4% / 260%"),
    ],
    wajah: "50% 6%",
    galeri: [foto("geng", "30% 30% / 300%"), foto("ketawa", "78% 40% / 300%")],
  },
];

// Pilihan huruf nama untuk template dari gambar
export const HURUF = {
  sambung: ["Huruf sambung", "var(--font-pinyon), cursive", 52],
  miring: ["Klasik miring", "var(--font-bodoni), serif", 42],
  tebal: ["Klasik tebal", "var(--font-gloock), serif", 40],
  halus: ["Klasik halus", "var(--font-gilda), serif", 40],
  polos: ["Modern polos", "var(--font-jakarta), sans-serif", 38],
  lebar: ["Modern lebar", "var(--font-unbounded), sans-serif", 30],
  poster: ["Poster", "var(--font-anton), sans-serif", 46],
  komik: ["Komik", "var(--font-bangers), sans-serif", 46],
};

// Bahan dasar template dari gambar
export const TEMA_GAMBAR = {
  desain: "gambar",
  lagu: "canon",
  mempelai: [null, null],
  galeri: [],
};

// Bingkai RekaBooth. Yang punya "tetap" memakai gambar di public/bingkai dan
// letaknya dihitung lib/susunan.js, dengan satuan lebar strip 310. Gambarnya
// dibuat dari kode di seni/bingkai.js.
export const FOTO_TAMU = [
  { gambar: foto("geng", "30% 14% / 185%"), alt: "Tamu bergaya bersama" },
  { gambar: foto("ketawa", "18% 40% / 200%"), alt: "Tamu tertawa bersama" },
  { gambar: foto("hijau", "45% 45% / 150%"), alt: "Teman-teman bercanda" },
  { gambar: foto("geng", "92% 14% / 190%"), alt: "Tamu berpose lucu" },
  { gambar: foto("ketawa", "92% 40% / 200%"), alt: "Dua tamu tertawa" },
];
