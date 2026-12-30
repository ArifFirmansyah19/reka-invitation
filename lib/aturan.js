// Isi halaman Ketentuan dan Privasi. Tiap bagian: id, judul, lalu paragrafnya.
// Kalau isinya diubah, ganti juga tanggal BERLAKU.
export const BERLAKU = "30 Desember 2026";

export const KETENTUAN = [
  {
    id: "pesan",
    judul: "Pesanan dan harga",
    isi: [
      "Mencoba tema dan membuat akun gratis. Kamu baru membayar saat undangan mau disebar.",
      "Harga mengikuti paket tema yang kamu pilih dan dibayar sekali, bukan langganan. RekaBooth, RekaVoice, dan GaleryManten adalah tambahan, dibayar hanya kalau kamu memakainya.",
      "RekaBooth memakai template yang tersedia. Nama dan tulisannya bisa kamu ganti, tapi desain bingkainya tidak bisa direvisi.",
      "Harga yang sudah kamu bayar tidak ikut berubah kalau daftar harga berganti.",
    ],
  },
  {
    id: "bayar",
    judul: "Pembayaran",
    isi: [
      "Bayar hanya ke rekening atau QRIS yang tertulis di halaman Pembayaran akunmu. Jangan transfer ke nomor lain yang mengaku dari Reka.",
      "Untuk transfer manual, kirim buktinya di halaman yang sama. Pesanan dianggap lunas setelah pembayarannya cocok.",
    ],
  },
  {
    id: "uang-kembali",
    judul: "Batal dan uang kembali",
    isi: [
      "Selama undangan belum pernah tayang, kamu boleh membatalkan dan uangmu kembali penuh.",
      "Setelah tayang, uangnya tidak bisa kembali. Isinya juga dikunci, jadi perbaikan dilakukan admin.",
      "Untuk membatalkan, hubungi admin dan sebutkan nomor pesananmu. Uang dikirim ke rekening atas namamu.",
    ],
  },
  {
    id: "tayang",
    judul: "Masa tayang",
    isi: [
      "Lamanya mengikuti paket dan dihitung sejak undangan pertama kali tayang, bukan sejak kamu membayar.",
      "Setelah habis, tamu tidak bisa membukanya lagi. Hubungi admin kalau mau memperpanjang.",
      "Kalau undangan tidak bisa dibuka karena gangguan di Reka, kabari admin supaya segera kami perbaiki.",
    ],
  },
  {
    id: "admin",
    judul: "Mengisi dan revisi",
    isi: [
      "Kalau mengisi sendiri, isinya bebas diubah selama undangan belum tayang. Setelah tayang, perbaikan dilakukan admin dan memakai jatah revisi paketmu.",
      "Kalau dibuatkan, admin menyusun undangan dari data dan foto yang kamu kirim. Jumlah revisinya mengikuti paket yang kamu pilih.",
      "Cek lagi ejaan nama, tanggal, jam, dan alamat sebelum undangan disebar.",
    ],
  },
  {
    id: "isi",
    judul: "Isi undangan",
    isi: [
      "Foto, lagu, dan tulisan yang kamu unggah tetap milikmu. Pastikan kamu memang boleh memakainya.",
      "Jangan memakai Reka untuk penipuan, menyamar sebagai orang lain, atau isi yang melanggar hukum. Undangan seperti itu bisa kami matikan.",
      "Tema, gambar, dan bingkai di Reka tidak boleh disalin atau dijual lagi.",
    ],
  },
];

export const PRIVASI = [
  {
    id: "disimpan",
    judul: "Yang kami simpan",
    isi: [
      "Akun: nama, email, nomor WhatsApp, dan foto profil kalau diisi. Kata sandimu disimpan dalam bentuk acak, jadi admin pun tidak bisa membacanya.",
      "Undangan: nama mempelai dan keluarga, acara, foto, cerita, dan rekening hadiah yang kamu isi.",
      "Tamu: nama dan nomor yang kamu masukkan, jawaban hadir, ucapan, serta jumlah undangan dibuka.",
      "Pembayaran: jumlah, tanggal, dan foto bukti transfer.",
      "Chat dengan admin di dalam akunmu.",
    ],
  },
  {
    id: "dipakai",
    judul: "Dipakai untuk apa",
    isi: [
      "Hanya untuk menampilkan undangan, memproses pesanan, mengamankan akun, dan membantumu kalau ada kendala.",
      "Kami tidak menjual datamu, dan tidak mengirim promosi ke tamumu.",
    ],
  },
  {
    id: "terlihat",
    judul: "Siapa yang bisa melihat",
    isi: [
      "Undangan yang sudah tayang bisa dibuka siapa pun yang punya linknya. Jadi isi secukupnya, terutama alamat rumah dan nomor rekening. Kami meminta mesin pencari seperti Google untuk tidak menampilkannya.",
      "Nomor tamu dan bukti bayar tidak tampil di undangan. Yang bisa melihatnya hanya kamu dan admin Reka.",
      "Nama dan nomor tamu di WA Blast terhapus sendiri setelah lewat sehari dari tanggal acara. Salinannya di cadangan ikut hilang saat cadangan lama dibuang, paling lama setahun.",
      "Datanya disimpan di layanan penyimpanan dan server yang kami sewa untuk menjalankan Reka.",
    ],
  },
  {
    id: "coba",
    judul: "Saat mencoba tanpa daftar",
    isi: [
      "Isian dan foto di halaman Coba isi tetap di perangkatmu. Baru dikirim ke Reka kalau kamu jadi memesan.",
    ],
  },
  {
    id: "drive",
    judul: "Google Drive",
    isi: [
      "Kalau kamu memakai RekaBooth, RekaVoice, atau GaleryManten, foto dan rekaman tamu masuk ke satu folder di Google Drive kamu. Reka hanya bisa membuka berkas yang dibuatnya sendiri, bukan isi Drive yang lain.",
      "Sambungannya bisa kamu putuskan kapan saja.",
    ],
  },
  {
    id: "instagram",
    judul: "Foto di Instagram Reka",
    isi: [
      "Fotomu hanya kami tampilkan kalau kamu menekan Boleh di halaman undanganmu. Izinnya bisa ditarik kapan saja dari tempat yang sama.",
    ],
  },
  {
    id: "testimoni",
    judul: "Cerita pelanggan",
    isi: [
      "Kalau kamu mengirim testimoni dari menu Testimoni, foto, bintang, dan ceritanya bisa tampil di halaman depan Reka bersama nama panggilan berdua. Fotonya baru kami posting di Instagram kalau kamu mencentang izinnya. Testimoninya bisa kamu hapus kapan saja dari menu yang sama.",
    ],
  },
  {
    id: "hakmu",
    judul: "Melihat, mengubah, atau menghapus",
    isi: [
      "Sebagian besar datamu bisa kamu lihat dan ubah sendiri dari akunmu. Setelah masa tayang habis, isinya masih tersimpan di sana.",
      "Mau semuanya dihapus? Hubungi admin dari email atau nomor WhatsApp yang terdaftar. Hak ini dijamin Undang-Undang Pelindungan Data Pribadi.",
    ],
  },
];
