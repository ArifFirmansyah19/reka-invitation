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
