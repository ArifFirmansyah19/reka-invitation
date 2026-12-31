import { rupiah } from "./paket";

const sebut = (daftar) =>
  daftar.length < 2
    ? daftar.join("")
    : `${daftar.slice(0, -1).join(", ")} dan ${daftar.at(-1)}`;

export const TOPIK = ["akun", "pesan", "bayar", "tamu", "rekabooth", "kendala"];

// Jawaban yang memuat harga, batas, atau masa tayang dari paket
export const IKUT_PAKET = [
  "dibuatkan",
  "biaya",
  "masa-aktif",
  "nama-tamu",
  "harga-booth",
  "suara",
  "galeri",
  "wa-otomatis",
];

// Jawaban bawaan sebagai tulisan biasa, untuk diubah admin
export const keTulisan = (t) =>
  [
    ...(t.teks ?? []),
    ...(t.status ?? []).map(([nama, arti]) => `${nama}: ${arti}`),
    ...(t.langkah ?? []).map((l, i) => `${i + 1}. ${l}`),
  ].join("\n");

// Kebalikannya: tiap baris jadi paragraf, baris bernomor jadi satu daftar
export function uraiJawaban(jawab) {
  const blok = [];
  for (const baris of jawab.split("\n").map((b) => b.trim())) {
    if (!baris) continue;
    const langkah = /^\d{1,2}[.)]\s+(.+)/.exec(baris)?.[1];
    if (!langkah) blok.push(baris);
    else if (Array.isArray(blok.at(-1))) blok.at(-1).push(langkah);
    else blok.push([langkah]);
  }
  return blok;
}

// Bawaan ditambah perubahan dari admin (tabel bantuan)
export const isiBantuan = (bahan) =>
  bantuanBawaan(bahan)
    .map((k) => ({
      ...k,
      isi: [
        ...k.isi.flatMap((t) => {
          const b = bahan.bantuan?.find((x) => x.bawaan === t.id);
          if (!b) return t;
          if (!b.aktif) return [];
          return b.jawab
            ? { id: t.id, tanya: b.tanya, jawab: b.jawab, tautan: t.tautan }
            : t;
        }),
        ...(bahan.bantuan ?? [])
          .filter((b) => !b.bawaan && b.aktif && b.topik === k.id)
          .map(({ id, tanya, jawab }) => ({ id, tanya, jawab })),
      ],
    }))
    .filter((k) => k.isi.length);

// Isi bawaan halaman Bantuan. Harga, batas, dan masa tayang diambil dari kelas yang
// sedang berlaku, jadi tidak perlu diubah di sini saat harganya berganti.
// teks berupa paragraf, langkah berupa urutan, status berupa [nama, arti], tautan berupa [alamat, nama].
export function bantuanBawaan({
  paket,
  hargaBooth,
  hargaSuara,
  hargaGaleri,
  hargaBlast,
  google,
}) {
  const dibuatkan = paket.filter((p) => p.dibuatkan_admin);
  const adaBooth = paket.filter((p) => p.rekabooth).map((p) => p.nama);
  const terbatas = paket.filter((p) => p.batas_tamu);
  return [
    {
      id: "akun",
      nama: "Akun dan aplikasi",
      isi: [
        {
          id: "daftar",
          tanya: "Bagaimana cara daftar akun?",
          teks: [
            "Daftar gratis. Kamu baru membayar saat undangannya mau disebar.",
          ],
          langkah: [
            "Buka halaman Daftar.",
            google
              ? "Tekan tombol Google, atau isi email, nomor WhatsApp, dan kata sandi minimal 8 karakter."
              : "Isi email, nomor WhatsApp, dan kata sandi minimal 8 karakter.",
            "Kalau memakai email, buka kotak masukmu dan klik link konfirmasinya.",
            "Masuk dengan email atau nomor WhatsApp, dan kata sandi tadi.",
          ],
          tautan: ["/register", "Daftar sekarang"],
        },
        {
          id: "email",
          tanya: "Email konfirmasinya tidak masuk. Harus bagaimana?",
          teks: [
            "Cek folder spam atau promosi dulu. Kalau tetap tidak ada, tekan Kirim ulang link di halaman setelah mendaftar. Pastikan juga alamat emailnya tidak salah ketik.",
            "Kalau email itu sudah pernah terdaftar, email baru tidak dikirim. Langsung masuk saja.",
          ],
          tautan: ["/login", "Ke halaman masuk"],
        },
        {
          id: "sandi",
          tanya: "Lupa kata sandi",
          teks: [
            "Buka halaman Lupa kata sandi, tulis emailmu, lalu tekan Kirim kode.",
            "Tulis kode yang masuk ke emailmu, lalu buat kata sandi baru. Cek juga folder spam.",
          ],
          tautan: ["/forgot-password", "Buat kata sandi baru"],
        },
        {
          id: "sesi",
          tanya: "Kenapa saya diminta masuk lagi?",
          teks: [
            "Demi keamanan, akunmu keluar otomatis setelah 1 jam tidak ada kegiatan. Masuk lagi seperti biasa, undanganmu tetap tersimpan.",
          ],
        },
        {
          id: "pasang",
          tanya: "Bagaimana cara memasang aplikasi Reka di HP?",
          teks: [
            "Reka dipasang langsung dari browser, tanpa Play Store atau App Store.",
            "Android: buka halaman pasang di Chrome, lalu tekan Pasang sekarang. Kalau tombolnya tidak ada, tekan titik tiga di kanan atas, lalu pilih Tambahkan ke layar utama atau Instal aplikasi.",
            "iPhone: buka halaman pasang di Safari, tekan tombol Bagikan (kotak dengan panah ke atas), lalu pilih Tambah ke Layar Utama.",
          ],
          tautan: ["/aplikasi", "Buka halaman pasang"],
        },
        {
          id: "tamu-aplikasi",
          tanya: "Apakah tamu harus memasang aplikasi juga?",
          teks: [
            "Tidak. Tamu cukup menekan link undangan, lalu undangannya terbuka di browser HP. Tidak perlu daftar atau masuk.",
          ],
        },
      ],
    },
    {
      id: "pesan",
      nama: "Pesan undangan",
      isi: [
        {
          id: "pesan-sendiri",
          tanya: "Bagaimana cara pesan dan mengisi sendiri?",
          langkah: [
            "Masuk ke akunmu, lalu tekan Buat undangan.",
            "Pilih tema. Harganya mengikuti paket tema itu, dan bisa diganti kapan saja.",
            "Isi nama, acara, foto, cerita, dan nomor rekening. Hasilnya langsung terlihat di samping, atau lewat Lihat hasil di HP.",
            "Buka tab Tema untuk mencoba template lain dengan data yang sama.",
            "Tekan Simpan draf. Lanjutkan kapan saja.",
            "Kalau sudah cocok, buka Keranjang untuk checkout. Setelah lunas, tayangkan lalu sebar.",
          ],
          tautan: ["/user/buat", "Buat undangan"],
        },
        ...(dibuatkan.length
          ? [
              {
                id: "dibuatkan",
                tanya: "Bisa dibuatkan admin?",
                teks: [
                  `Bisa, ${dibuatkan.length === paket.length ? "di semua paket" : `untuk tema paket ${sebut(dibuatkan.map((p) => p.nama))}`}. Revisinya ${sebut(dibuatkan.map((p) => `${p.revisi} kali di paket ${p.nama}`))}.`,
                ],
                langkah: [
                  "Tekan Buat undangan, lalu Mau dibuatkan admin saja?",
                  "Pilih temanya, lalu isi nama panggilan dan tanggal acaranya.",
                  "Isi nomor WhatsApp dan permintaan khusus kalau ada.",
                  "Isi nama lengkap, acara, dan foto, lalu tekan Kirim ke admin.",
                  "WhatsApp terbuka dengan datamu di dalamnya. Tinggal tekan kirim, lalu checkout.",
                  "Cek hasilnya, minta revisi kalau perlu, lalu undangan siap disebar.",
                ],
                tautan: ["/user/buat?cara=admin", "Pesan ke admin"],
              },
            ]
          : []),
        {
          id: "desain-khusus",
          tanya: "Desain yang saya mau tidak ada di daftar tema",
          teks: [
            "Kirim contoh gambarnya ke admin lewat Chat admin. Admin akan bilang bisa atau tidak, berapa lama, dan berapa biayanya sebelum kamu membayar apa pun.",
          ],
          tautan: ["/tema", "Lihat semua tema"],
        },
        {
          id: "coba-tema",
          tanya: "Isi sekali, bisa dicoba ke semua tema?",
          teks: [
            "Bisa. Nama, foto, acara, cerita, dan rekeningmu tersimpan terpisah dari temanya, jadi tidak perlu diisi ulang.",
          ],
          langkah: [
            "Buka undanganmu, tekan Edit undangan, isi datanya, lalu tekan Simpan draf.",
            "Buka tab Tema.",
            "Tekan template mana saja. Hasilnya langsung memakai datamu.",
            "Sudah ketemu yang cocok? Tekan Simpan draf. Kalau belum ditekan, temamu tidak berubah.",
          ],
          tautan: ["/user", "Buka undangan saya"],
        },
        {
          id: "warna-tema",
          tanya: "Warna temanya bisa diganti?",
          teks: [
            "Bisa. Tiap tema punya warna asli dan empat pilihan lain. Warna tulisan, latar, dan hiasannya menyesuaikan sendiri supaya tetap serasi.",
          ],
          langkah: [
            "Buka undanganmu, lalu tekan Edit undangan.",
            "Pilih warnanya di kotak Warna tema.",
            "Cek hasilnya, lalu tekan Simpan draf.",
          ],
          tautan: ["/user", "Buka undangan saya"],
        },
        {
          id: "mode-susun",
          tanya: "Bisa mengubah urutan bagian undangan?",
          teks: [
            "Bisa, lewat Mode Susun. Kamu bisa menggeser urutannya, menyembunyikan bagian, dan mengganti judul, salam, serta kalimat pembuka dan penutup.",
          ],
          langkah: [
            "Buka undanganmu, tekan Edit undangan, lalu buka tab Susun.",
            "Pegang titik-titik di kiri keping, lalu geser ke atas atau ke bawah.",
            "Tekan ikon mata untuk menyembunyikan bagian. Tekan kepingnya untuk mengganti judul.",
            "Cek hasilnya, lalu tekan Simpan draf.",
          ],
          tautan: ["/coba?cara=susun", "Coba Mode Susun"],
        },
        {
          id: "ubah-isi",
          tanya: "Isinya masih bisa diubah setelah tayang?",
          teks: [
            "Sebelum tayang, kamu bebas mengubah isinya berapa kali pun. Setelah tayang, isinya dikunci supaya yang dilihat tamu tidak berubah tiba-tiba.",
            "Kalau ada yang salah setelah tayang, buka halaman undanganmu dan tekan Izinkan admin mengubah, lalu kabari admin lewat chat. Admin membetulkannya dan memakai jatah revisi paketmu. Linknya tetap sama.",
          ],
        },
        {
          id: "rekening",
          tanya: "Bisa memasang lebih dari satu rekening?",
          teks: [
            "Bisa, sampai 8. Boleh campur rekening bank, DANA, GoPay, OVO, ShopeePay, LinkAja, dan gambar QRIS. Isinya di bagian Amplop digital.",
          ],
        },
      ],
    },
    {
      id: "bayar",
      nama: "Bayar sampai tayang",
      isi: [
        {
          id: "cara-bayar",
          tanya: "Bagaimana urutannya dari bayar sampai undangan tayang?",
          langkah: [
            "Buka Keranjang, lalu tekan Checkout.",
            "Tambah RekaBooth, RekaVoice, atau GaleryManten kalau mau, lalu tekan Lanjut bayar. Setelah pembayaran diterima, invoicenya otomatis masuk ke emailmu dan tersimpan di menu Invoice.",
            "Transfer sesuai totalnya ke salah satu rekening atau QRIS. Semuanya dibayar sekali.",
            "Unggah foto struk atau tangkapan layarnya, lalu tekan Kirim bukti ke admin.",
            "Admin mengecek. Kalau cocok, statusnya jadi Lunas.",
            "Pastikan jam acara, nama tempat, dan foto sampul sudah diisi, lalu tekan Tayangkan undangan.",
            "Setelah disetujui, undangan tayang dan linknya bisa dibagikan.",
          ],
          tautan: ["/user/bayar", "Buka Keranjang"],
        },
        {
          id: "uang-kembali",
          tanya: "Bisa batal dan minta uang kembali?",
          teks: [
            "Bisa. Selama undangan belum pernah tayang, uangmu kembali penuh. Hubungi admin dan sebutkan nomor pesananmu.",
            "Setelah tayang, uangnya tidak bisa kembali. Kalau ada yang perlu dibetulkan, admin yang mengubahkan.",
          ],
          tautan: ["/ketentuan#uang-kembali", "Baca ketentuan"],
        },
        {
          id: "belum-aktif",
          tanya: "Sudah bayar, tapi undangan belum aktif",
          teks: ["Lihat status di halaman undanganmu, lalu cocokkan di sini:"],
          status: [
            [
              "Bukti sedang dicek",
              "Tunggu admin. Biasanya dicek di hari yang sama. Kalau mendesak, tekan tombol WhatsApp di halaman pembayaran.",
            ],
            [
              "Bukti ditolak",
              "Alasannya tertulis di halaman pembayaran. Di situ kamu bisa kirim bukti lagi, bayar ulang, atau membatalkan pesanan.",
            ],
            [
              "Sudah lunas, belum tayang",
              "Lengkapi jam acara, nama tempat, dan foto sampul, simpan, lalu tekan Tayangkan undangan. Langkah ini sering terlewat.",
            ],
            [
              "Menunggu admin menayangkan",
              "Isinya sudah beres, tinggal disetujui admin.",
            ],
          ],
          tautan: ["/user", "Cek status undangan"],
        },
        {
          id: "bukti-belum",
          tanya: "Sudah transfer, tapi belum mengirim bukti",
          teks: [
            "Kirim saja buktinya sekarang di halaman pembayaran. Admin tidak menerima pemberitahuan dari transfernya, jadi tanpa bukti pesananmu tetap tertulis belum dibayar.",
          ],
          tautan: ["/user/bayar", "Kirim bukti"],
        },
        {
          id: "salah-jumlah",
          tanya: "Jumlah transfernya salah, atau nama pengirimnya beda",
          teks: [
            "Tetap kirim buktinya, lalu jelaskan di kolom Catatan. Untuk jumlah yang kurang atau lebih, kabari admin juga supaya cepat dibereskan.",
          ],
        },
        {
          id: "biaya",
          tanya: "Berapa biayanya, dan apakah ada langganan?",
          teks: [
            `Harganya mengikuti paket temanya: ${paket.map((p) => `${p.nama} ${rupiah(p.harga)}`).join(", ")}. Semuanya sekali bayar, bukan langganan.`,
            "Paketnya tertulis di tiap tema. Kalau sedang ada promo, harga normalnya dicoret dan harga promonya tertulis di sebelahnya.",
          ],
          tautan: ["/#harga", "Bandingkan paket"],
        },
        {
          id: "kode-promo",
          tanya: "Bagaimana cara memakai promo atau kode promo?",
          teks: [
            "Promo tanpa kode terpasang sendiri. Kalau punya kode, buka Checkout undanganmu, tekan Punya kode promo, tulis kodenya, lalu tekan Pakai.",
            "Satu undangan hanya memakai satu promo, yaitu yang paling murah. Kalau undangannya dibuat selama promo, harganya masih berlaku sampai satu hari setelah promo selesai.",
            "Setelah dibayar, harganya terkunci. Promonya selesai atau harga paketnya naik, tidak ada tagihan tambahan untuk undangan itu.",
          ],
          tautan: ["/user/bayar", "Buka Keranjang"],
        },
        {
          id: "ganti-kelas",
          tanya: "Bisa pindah ke tema yang paketnya berbeda?",
          teks: [
            "Bisa. Sebelum dibayar, harganya langsung mengikuti paket tema yang baru.",
            "Setelah lunas dan belum tayang, pindah ke paket yang sama atau lebih rendah gratis. Untuk paket yang lebih tinggi, kamu cukup membayar selisihnya, dan temanya berganti setelah admin menerima pembayaranmu.",
          ],
          tautan: ["/user", "Buka undangan saya"],
        },
        {
          id: "masa-aktif",
          tanya: "Berapa lama undangan aktif?",
          teks: [
            `${paket.map((p) => `Paket ${p.nama} ${p.masa_aktif_bulan} bulan`).join(", ")}. Hitungannya mulai saat undangan pertama kali tayang, bukan saat kamu membayar.`,
            "Tanggal berakhirnya tertulis di halaman undanganmu, di bagian Penayangan.",
          ],
        },
        {
          id: "habis",
          tanya: "Masa aktifnya habis. Apakah datanya hilang?",
          teks: [
            "Tidak. Tamu tidak bisa membuka undangannya lagi, tapi isi, foto, dan ucapannya masih ada di akunmu. Hubungi admin untuk memperpanjang.",
          ],
        },
      ],
    },
    {
      id: "tamu",
      nama: "Kirim ke tamu",
      isi: [
        {
          id: "wa",
          tanya:
            "Bagaimana cara mengirim undangan ke banyak tamu lewat WhatsApp?",
          langkah: [
            "Buka menu WA Blast, lalu pilih undangan yang sudah tayang.",
            "Tekan Unduh template, isi nama dan nomor HP tamu di Excel, lalu tekan Unggah Excel. Kalau cuma beberapa, tekan Isi manual.",
            "Cek isi pesannya. Nama tamu, link, nama mempelai, dan tanggalnya terpasang otomatis.",
            "Tekan Blast untuk mengirim ke semua yang belum, atau tekan Kirim di kartu salah satu tamu.",
            "WhatsApp terbuka dengan pesan siap kirim. Tekan kirim di sana, kembali ke Reka, lalu lanjut ke tamu berikutnya.",
          ],
          tautan: ["/user/blast", "Buka WA Blast"],
        },
        {
          id: "wa-otomatis",
          tanya: "Kenapa pesannya tidak terkirim otomatis semuanya?",
          teks: [
            "Pesannya dikirim dari nomor WhatsApp kamu sendiri, jadi WhatsApp mengharuskan kamu yang menekan tombol kirim. Cara ini juga lebih aman untuk nomormu daripada kirim massal.",
            "Kirim pelan-pelan, dan mulai dari orang yang sudah menyimpan nomormu.",
            `Blast langsung yang mengirim semuanya sekali tekan sedang disiapkan, ${rupiah(hargaBlast)} per pesan. Mengirim dari WhatsApp kamu sendiri tetap gratis.`,
          ],
        },
        {
          id: "hapus-tamu",
          tanya: "Sampai kapan data tamu disimpan?",
          teks: [
            "Nama dan nomor tamu di WA Blast terhapus otomatis setelah lewat sehari dari tanggal acara. Jawaban hadir dan doa dari tamu tetap ada di menu Tamu.",
          ],
        },
        {
          id: "nama-tamu",
          tanya: "Apakah tiap tamu melihat namanya sendiri?",
          teks: [
            `Ya. Nama di undangan mengikuti nama di daftar tamu, jadi tulis persis seperti yang mau ditampilkan, misalnya "Om Hani dan Bu Andini".${terbatas.length ? ` Paket ${sebut(terbatas.map((p) => `${p.nama} untuk ${p.batas_tamu} tamu`))}, paket lainnya tanpa batas.` : ""}`,
          ],
        },
        {
          id: "link-gagal",
          tanya: "Tamu bilang linknya tidak bisa dibuka",
          teks: [
            "Pastikan undangannya sudah berstatus tayang dan masa aktifnya belum habis. Kalau Alamat undangan pernah kamu ubah, kirim ulang link yang baru.",
          ],
        },
      ],
    },
    {
      id: "rekabooth",
      nama: "RekaBooth, RekaVoice, GaleryManten",
      isi: [
        {
          id: "pakai-booth",
          tanya: "Bagaimana cara memakai RekaBooth?",
          teks: [
            "RekaBooth adalah photobooth di HP tiap tamu. Fotonya memakai bingkai pilihanmu dan masuk ke Google Drive kamu.",
          ],
          langkah: [
            "Buka undanganmu, lalu tekan RekaBooth.",
            "Pilih template bingkainya, sampai 10. Nama dan tulisannya bisa diubah.",
            "Sambungkan Google Drive, lalu tekan Izinkan. Reka hanya membuat satu folder untuk acaramu.",
            "Bayar sesuai jumlah template yang dipilih.",
            "Setelah undangan tayang, tombol RekaBooth muncul di undanganmu. Kode QR untuk dicetak juga tersedia.",
          ],
          tautan: ["/demo/booth", "Coba RekaBooth"],
        },
        {
          id: "harga-booth",
          tanya: "Berapa harga RekaBooth?",
          teks: [
            `${rupiah(hargaBooth)} per template, sekali bayar. Misalnya 3 template jadi ${rupiah(hargaBooth * 3)}.${adaBooth.length ? ` Di paket ${sebut(adaBooth)} sudah termasuk.` : ""}`,
            "Desainnya memakai template yang ada. Nama, tanggal, dan tulisannya bebas kamu ganti sendiri, tapi tidak ada revisi desain bingkainya.",
            "Mau tambah template setelah lunas? Buka RekaBooth, pilih undangannya, lalu tekan Tambah template. Kamu hanya membayar tambahannya, dan template yang lama tetap jalan.",
          ],
        },
        {
          id: "foto-tidak-masuk",
          tanya: "Foto RekaBooth tidak masuk ke Google Drive",
          teks: [
            "Buka halaman RekaBooth dan lihat bagian Google Drive. Kalau tertulis belum tersambung, sambungkan lagi dengan akun Google yang sama. Cek juga apakah penyimpanan Drive kamu penuh.",
          ],
        },
        {
          id: "suara",
          tanya: "Apa itu RekaVoice?",
          teks: [
            `RekaVoice adalah titipan suara dari tamu. Mereka merekam ucapan dari undanganmu, dan rekamannya masuk ke Google Drive kamu. Harganya ${rupiah(hargaSuara)} untuk satu undangan. Pasang dari Checkout, atau dari tombol RekaVoice di halaman undanganmu.`,
          ],
        },
        {
          id: "galeri",
          tanya: "Apa itu GaleryManten?",
          teks: [
            `GaleryManten mengumpulkan foto acara dari HP tamu lewat satu kode QR. Tamu tidak perlu akun atau aplikasi. Harganya ${rupiah(hargaGaleri)} untuk satu undangan, sekali bayar.`,
            "Fotonya masuk ke Google Drive kamu, di folder Foto dari tamu. Tamu lain tidak bisa melihatnya. Ukurannya dikecilkan sedikit supaya cepat terkirim, tapi tetap tajam untuk dicetak.",
          ],
          langkah: [
            "Pasang GaleryManten dari Checkout, atau dari halaman undanganmu.",
            "Sambungkan Google Drive, lalu tekan Izinkan.",
            "Setelah lunas, cetak kode QR-nya dan pasang di meja tamu.",
            "Di hari H, tamu scan, pilih foto, dan fotonya terkirim. Kalau acaranya selesai, kamu bisa menutup kirimannya.",
          ],
          tautan: ["/demo/galeri", "Coba GaleryManten"],
        },
      ],
    },
    {
      id: "kendala",
      nama: "Kendala lain",
      isi: [
        {
          id: "foto-gagal",
          tanya: "Foto tidak bisa diunggah",
          teks: [
            "Pakai JPG, PNG, atau WebP di bawah 20 MB, dan pastikan internetnya stabil. Foto dari iPhone yang berformat HEIC perlu disimpan dulu sebagai JPG.",
          ],
        },
        {
          id: "musik",
          tanya: "Lagunya tidak langsung berbunyi",
          teks: [
            "Browser baru mengizinkan suara setelah layar ditekan, jadi lagu mulai saat tamu menekan Buka undangan. Kalau tetap sunyi, cek volume dan mode senyap HP, lalu tekan tombol musik di kiri bawah.",
          ],
        },
        {
          id: "chat",
          tanya: "Chat dengan admin hilang sendiri atau tidak?",
          teks: [
            "Tulisannya tidak. Pesannya tersimpan sampai kamu menghapusnya. Tekan lama satu pesan untuk menghapusnya, atau buka tombol titik tiga untuk menghapus semuanya.",
            "Foto dan dokumen bisa dikirim, paling besar 10 MB per file. Filenya terhapus otomatis setelah 3 hari, jadi unduh dulu yang masih dibutuhkan.",
          ],
          tautan: ["/user/chat", "Buka chat"],
        },
        {
          id: "hapus",
          tanya: "Bisa menghapus undangan yang tidak jadi?",
          teks: [
            "Bisa selama belum dibayar dan tidak ada bukti yang sedang dicek. Tombol Hapus ada di menu Draf undangan. Setelah dihapus, isinya tidak bisa dikembalikan.",
          ],
        },
      ],
    },
  ];
}
