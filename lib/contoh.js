// Alamat web yang tampil di peraga halaman depan dan Cara pesan. Hanya tulisan,
// link sungguhan memakai SITUS_TAMU di lib/supabase.js.
export const SITUS_CONTOH = "reka.id";

// Data contoh untuk demo undangan. Nanti diganti data pasangan dari database.
export const CONTOH = {
  tanggal: "2027-02-20",
  wanita: {
    panggilan: "Naya",
    lengkap: "Naya Prameswari",
    keluarga: "Putri kedua dari Bapak Surya dan Ibu Ratna",
    instagram: "naya.contoh",
  },
  pria: {
    panggilan: "Raka",
    lengkap: "Raka Aditama",
    keluarga: "Putra pertama dari Bapak Bayu dan Ibu Lestari",
    instagram: "raka.contoh",
  },
  acara: [
    { nama: "Akad", mulai: "08.00", selesai: "10.00" },
    { nama: "Resepsi", mulai: "11.00", selesai: "14.00" },
  ],
  tempat: {
    nama: "Gedung Serbaguna",
    alamat: "Jalan Contoh No. 1, Kota Contoh",
  },
  kutipan: {
    teks: "Kami tidak mencari yang selalu benar. Kami mencari yang selalu mau pulang, lalu bercerita.",
    sumber: "Naya dan Raka",
  },
  turut: [
    "Keluarga Besar Bapak Surya",
    "Keluarga Besar Bapak Bayu",
    "Teman kantor lantai tiga",
  ],
  busana: {
    catatan: "Pakai yang nyaman, dengan warna senada ini.",
    warna: ["#F4EBC6", "#C9B98A", "#7C8B6A", "#3E4A38"],
  },
  siaran: "https://www.youtube.com/",
  cerita: [
    {
      waktu: "2019",
      judul: "Salah kirim pesan",
      isi: "Raka salah kirim tugas kelompok ke Naya. Balasannya panjang sampai malam.",
    },
    {
      waktu: "2022",
      judul: "Jadi teman pulang",
      isi: "Kantor kami searah. Dari sekadar menumpang, jadi menunggu.",
    },
    {
      waktu: "2026",
      judul: "Satu pertanyaan",
      isi: "Di warung bakso langganan, Raka bertanya. Naya menjawab sebelum kuahnya dingin.",
    },
  ],
  amplop: [
    {
      jenis: "nomor",
      bank: "Bank Contoh",
      nomor: "0000000000",
      nama: "Naya Prameswari",
    },
    {
      jenis: "nomor",
      bank: "Dompet Contoh",
      nomor: "080000000000",
      nama: "Raka Aditama",
    },
  ],
  ucapan: [
    { nama: "Tante Mira", pesan: "Selamat ya, semoga selalu rukun." },
    { nama: "Dimas", pesan: "Akhirnya! Sampai ketemu di pelaminan." },
  ],
};

// Cerita yang lebih panjang untuk demo Seulanga
const CERITA_PANJANG = [
  {
    waktu: "2019",
    judul: "Salah kirim pesan",
    isi: "Raka salah kirim tugas kelompok ke Naya. Naya membalas dengan daftar kesalahan di halaman tiga, lengkap dengan nomor barisnya. Raka berterima kasih, lalu bertanya hal lain. Balasannya panjang sampai malam.",
  },
  {
    waktu: "2020",
    judul: "Berteman lewat layar",
    isi: "Kuliah pindah ke rumah masing-masing. Setiap Jumat malam kami menonton film yang sama dari dua kota, lalu berdebat soal akhir ceritanya. Naya hampir selalu menang.",
  },
  {
    waktu: "2022",
    judul: "Jadi teman pulang",
    isi: "Kantor kami ternyata searah. Awalnya Naya hanya menumpang kalau hujan. Lama-lama Raka tetap menunggu di parkiran walau langit cerah, dan tidak ada yang membahasnya.",
  },
  {
    waktu: "2024",
    judul: "Bertemu keluarga",
    isi: "Raka datang membawa kue yang ternyata tidak disukai siapa pun di rumah Naya. Ayah Naya tetap menghabiskan dua potong, lalu mengajaknya memperbaiki keran dapur. Sejak hari itu Raka selalu ditanya kapan datang lagi.",
  },
  {
    waktu: "2026",
    judul: "Satu pertanyaan",
    isi: "Di warung bakso langganan, Raka bertanya. Tidak ada bunga dan tidak ada musik, hanya dua mangkuk yang masih mengepul. Naya menjawab sebelum kuahnya dingin.",
  },
  {
    waktu: "2027",
    judul: "Pulang ke rumah yang sama",
    isi: "Sekarang kami tidak perlu lagi saling menunggu di parkiran. Kami ingin memulainya dengan doa dari orang-orang yang menemani perjalanan ini, termasuk kamu.",
  },
];

// Isi demo Seulanga. Nomor rekeningnya sengaja nol semua supaya tidak ada yang
// mengirim uang ke rekening orang lain.
export const CONTOH_SEULANGA = {
  ...CONTOH,
  tempat: { nama: "Masjid Contoh", alamat: "Jalan Contoh No. 1, Kota Contoh" },
  acara: [
    { nama: "Akad", mulai: "08.00", selesai: "10.00" },
    {
      nama: "Resepsi",
      mulai: "11.00",
      selesai: "14.00",
      tanggal: "2027-02-21",
      tempat: "Gedung Serbaguna",
      alamat: "Jalan Contoh No. 25, Kota Contoh",
    },
  ],
  cerita: CERITA_PANJANG,
  kutipan: {},
  turut: [],
  busana: {},
  siaran: "",
  amplop: [
    {
      jenis: "nomor",
      bank: "Bank Mandiri",
      nomor: "000 00 0000000 0",
      nama: "Naya Prameswari",
    },
    {
      jenis: "nomor",
      bank: "Bank BRI",
      nomor: "0000 00 000000 00 0",
      nama: "Raka Aditama",
    },
    {
      jenis: "nomor",
      bank: "DANA",
      nomor: "0800 0000 0000",
      nama: "Naya Prameswari",
    },
    {
      jenis: "nomor",
      bank: "GoPay",
      nomor: "0800 0000 0000",
      nama: "Raka Aditama",
    },
  ],
  ucapan: [
    { nama: "Tante Mira", pesan: "Selamat ya, semoga selalu rukun." },
    { nama: "Dimas", pesan: "Akhirnya! Sampai ketemu di pelaminan." },
    {
      nama: "Cut Rania",
      pesan:
        "Barakallah, Naya dan Raka. Semoga jadi keluarga yang sakinah, mawaddah, warahmah.",
    },
    { nama: "Pak Hendra", pesan: "Kami sekeluarga pasti datang." },
    {
      nama: "Teman kantor",
      pesan: "Raka, jangan lupa hari Senin tetap ada rapat. Bercanda, selamat!",
    },
    { nama: "Teuku Fadhil", pesan: "Doa terbaik dari Banda Aceh." },
    { nama: "Lala", pesan: "Nay, aku sudah siapkan tisu dari sekarang." },
    { nama: "Om Bayu", pesan: "Selamat menempuh hidup baru." },
  ],
};

// Demo tema "Zaman now". Rekening, tempat, dan ucapannya sama dengan demo
// Seulanga, ceritanya ditulis ulang supaya cocok dengan gaya tiap tema.
const cerita = (...baris) =>
  baris.map(([waktu, judul, isi]) => ({ waktu, judul, isi }));

const RAMAI = {
  ...CONTOH,
  tempat: CONTOH_SEULANGA.tempat,
  acara: CONTOH_SEULANGA.acara,
  amplop: CONTOH_SEULANGA.amplop,
};

const ISI_RAMAI = {
  playlist: {
    cerita: cerita(
      [
        "2019",
        "Salah kirim",
        "Raka salah kirim tugas kelompok ke Naya. Naya membalas dengan daftar kesalahan di halaman tiga. Lagu pertama kami, dan nadanya masih sumbang.",
      ],
      [
        "2020",
        "Dua kota, satu lagu",
        "Kuliah pindah ke rumah masing-masing. Setiap Jumat malam kami memutar lagu yang sama dari dua kota, lalu berdebat soal bagian terbaiknya.",
      ],
      [
        "2022",
        "Teman pulang",
        "Kantor kami searah. Naya yang pilih lagu, Raka yang pegang setir. Lama-lama jalannya terasa kurang panjang.",
      ],
      [
        "2024",
        "Kunjungan pertama",
        "Raka datang membawa kue yang tidak disukai siapa pun di rumah Naya. Ayah Naya tetap menghabiskan dua potong, lalu mengajaknya bernyanyi lagu lama.",
      ],
      [
        "2026",
        "Satu pertanyaan",
        "Di warung bakso langganan, tanpa musik sama sekali. Naya menjawab sebelum kuahnya dingin.",
      ],
      [
        "2027",
        "Sah",
        "Lagu ini belum selesai direkam. Bagian akhirnya butuh suara kamu di hari itu.",
      ],
    ),
    ucapan: [
      { nama: "Sinta", pesan: "Request satu lagu buat joget, boleh kan?" },
      { nama: "Dimas", pesan: "Akhirnya! Sampai ketemu di pelaminan." },
      { nama: "Tante Mira", pesan: "Selamat ya, semoga selalu rukun." },
      {
        nama: "Teman kantor",
        pesan: "Pantas lagu di mobil Raka jadi galau semua. Selamat!",
      },
      { nama: "Pak Hendra", pesan: "Kami sekeluarga pasti datang." },
      { nama: "Lala", pesan: "Nay, aku sudah siapkan tisu dari sekarang." },
      { nama: "Om Bayu", pesan: "Selamat menempuh hidup baru." },
    ],
  },
  gulir: {
    cerita: cerita(
      [
        "2019",
        "POV: tugasmu dikoreksi orang asing",
        "Raka salah kirim tugas ke Naya. Balasannya: daftar kesalahan, lengkap dengan nomor barisnya.",
      ],
      [
        "2020",
        "Nonton bareng, beda kota",
        "Film yang sama, jam yang sama, dua kota. Yang kalah debat harus kirim jajanan. Raka kirim terus.",
      ],
      [
        "2022",
        "Katanya cuma searah",
        "Awalnya Naya menumpang kalau hujan. Lalu kemarau datang, dan Raka tetap menunggu di parkiran.",
      ],
      [
        "2024",
        "Ketemu calon mertua",
        "Bawa kue, ternyata tidak ada yang suka. Pulangnya malah disuruh memperbaiki keran dapur. Berhasil.",
      ],
      [
        "2026",
        "Dilamar di warung bakso",
        "Tidak ada bunga, tidak ada kejutan. Hanya dua mangkuk yang masih mengepul dan satu pertanyaan.",
      ],
      [
        "2027",
        "Bagian yang kamu tunggu",
        "Kami sah! Tapi yang ini tidak bisa ditonton dari HP. Datang langsung, ya.",
      ],
    ),
    ucapan: [
      { nama: "Lala", pesan: "Nangis di bagian keran dapur." },
      { nama: "Dimas", pesan: "Akhirnya sampai juga di bagian ini!" },
      {
        nama: "Sinta",
        pesan: "Bakso mana? Mau coba, siapa tahu dilamar juga.",
      },
      { nama: "Tante Mira", pesan: "Selamat ya, semoga selalu rukun." },
      { nama: "Pak Hendra", pesan: "Kami sekeluarga pasti datang." },
      { nama: "Teman kantor", pesan: "Raka, Senin tetap ada rapat ya." },
      { nama: "Om Bayu", pesan: "Selamat menempuh hidup baru." },
    ],
  },
  linimasa: {
    cerita: cerita(
      [
        "2019",
        "Pesan pertama",
        "Raka salah kirim tugas kelompok ke Naya. Naya membalas dengan koreksi di halaman tiga. Sejak itu obrolannya tidak pernah benar-benar berhenti.",
      ],
      [
        "2020",
        "Jumat malam",
        "Kami kuliah dari rumah masing-masing. Setiap Jumat menonton film yang sama dari dua kota, lalu berdebat soal akhir ceritanya.",
      ],
      [
        "2022",
        "Kursi sebelah",
        "Kantor kami searah. Naya menumpang kalau hujan. Waktu langit cerah pun Raka tetap menunggu, dan tidak ada yang membahasnya.",
      ],
      [
        "2024",
        "Rumah Naya",
        "Raka membawa kue yang tidak disukai siapa pun. Ayah Naya tetap menghabiskan dua potong, lalu mengajaknya memperbaiki keran dapur.",
      ],
      [
        "2026",
        "Meja nomor empat",
        "Warung bakso langganan, dua mangkuk yang masih mengepul, dan satu pertanyaan. Naya menjawab sebelum kuahnya dingin.",
      ],
      [
        "2027",
        "Unggahan berikutnya",
        "Foto yang paling kami tunggu belum diambil. Kami ingin kamu ada di dalamnya.",
      ],
    ),
    ucapan: [
      { nama: "Lala", pesan: "Nay, aku sudah siapkan tisu dari sekarang." },
      { nama: "Dimas", pesan: "Akhirnya diunggah juga. Selamat!" },
      { nama: "Tante Mira", pesan: "Selamat ya, semoga selalu rukun." },
      { nama: "Sinta", pesan: "Foto keluarganya nanti aku di tengah, ya." },
      { nama: "Pak Hendra", pesan: "Kami sekeluarga pasti datang." },
      { nama: "Teman kantor", pesan: "Cakep semua. Raka kok bisa." },
      { nama: "Om Bayu", pesan: "Selamat menempuh hidup baru." },
    ],
  },
  tayang: {
    cerita: cerita(
      [
        "2019",
        "Salah alamat",
        "Raka mengirim tugas kelompok ke orang yang salah. Orang itu Naya, dan ia mengoreksi halaman tiga tanpa diminta.",
      ],
      [
        "2020",
        "Layar terpisah",
        "Dua kota, satu film, setiap Jumat malam. Debat soal akhir ceritanya selalu lebih panjang daripada filmnya.",
      ],
      [
        "2022",
        "Penumpang tetap",
        "Naya menumpang mobil Raka kalau hujan. Lalu musim kemarau datang, dan kursi itu tidak pernah kosong.",
      ],
      [
        "2024",
        "Tamu istimewa",
        "Raka bertemu keluarga Naya. Kuenya gagal, tetapi keran dapur yang bocor berhasil ia perbaiki. Ayah Naya memberi nilai delapan.",
      ],
      [
        "2026",
        "Adegan bakso",
        "Diambil sekali jadi, tanpa latihan. Satu pertanyaan, satu jawaban, dua mangkuk yang masih mengepul.",
      ],
      [
        "2027",
        "Episode puncak",
        "Tayang langsung, tanpa siaran ulang. Kursi untukmu sudah kami siapkan.",
      ],
    ),
    ucapan: [
      { nama: "Tante Mira", pesan: "Pemeran utamanya cakep semua." },
      { nama: "Dimas", pesan: "Nonton langsung di lokasi, gas!" },
      { nama: "Lala", pesan: "Ditunggu episode selanjutnya." },
      { nama: "Sinta", pesan: "Adegan bakso paling juara." },
      { nama: "Pak Hendra", pesan: "Kami sekeluarga pasti datang." },
      { nama: "Teman kantor", pesan: "Raka ternyata bisa memperbaiki keran." },
      { nama: "Om Bayu", pesan: "Selamat menempuh hidup baru." },
    ],
  },
  // Di tema ini Naya dan Raka bercerita bergantian, mulai dari Naya
  obrolan: {
    cerita: cerita(
      [
        "2019",
        "Dia salah kirim tugas",
        "Tiba-tiba ada tugas kelompok masuk ke HP aku, dari orang yang tidak kukenal. Ya sudah, aku koreksi sekalian.",
      ],
      [
        "2020",
        "Halaman tiga dicoret semua",
        "Aku cuma mau bilang maaf, malah diajak debat film tiap Jumat malam. Dari dua kota pula. Dia hampir selalu menang.",
      ],
      [
        "2022",
        "Terus aku mulai menumpang",
        "Kantor kami searah. Awalnya kalau hujan saja. Lama-lama tidak hujan pun dia menunggu di parkiran.",
      ],
      [
        "2024",
        "Aku bertemu ayahnya",
        "Bawa kue, tidak ada yang suka. Untung keran dapurnya bocor, jadi aku ada gunanya.",
      ],
      [
        "2026",
        "Dia bertanya di warung bakso",
        "Tidak ada bunga, tidak ada musik. Aku jawab iya sebelum kuahnya dingin.",
      ],
      [
        "2027",
        "Sekarang giliran kamu",
        "Kami ingin memulainya dengan doa dari orang-orang yang menemani perjalanan ini. Termasuk kamu, makanya masuk grup.",
      ],
    ),
    ucapan: [
      { nama: "Om Hendra", pesan: "Alhamdulillah, akhirnya!" },
      { nama: "Tante Mira", pesan: "Selamat ya, semoga selalu rukun." },
      { nama: "Dimas", pesan: "Grup paling ditunggu tahun ini." },
      { nama: "Lala", pesan: "Nay, aku sudah siapkan tisu dari sekarang." },
      { nama: "Budhe Sri", pesan: "Budhe bawa rendang, ya." },
      { nama: "Sinta", pesan: "Jangan keluar grup dulu, seru." },
      { nama: "Om Bayu", pesan: "Selamat menempuh hidup baru." },
    ],
  },
};

// Isi contoh yang cocok untuk tiap tema
export const contohUntuk = (susunan) =>
  susunan === "seulanga"
    ? CONTOH_SEULANGA
    : ISI_RAMAI[susunan]
      ? { ...RAMAI, ...ISI_RAMAI[susunan] }
      : CONTOH;
