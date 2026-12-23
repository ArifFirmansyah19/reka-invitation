// Semua lagu dari YouTube dimatikan dulu. Ubah jadi true untuk memakainya lagi,
// lalu aktifkan lagunya dari menu Musik.
export const PAKAI_YOUTUBE = false;

// Daftar cadangan kalau database tidak menjawab. Lagu di website diatur admin
// lewat menu Musik.
// Lagu populer yang diputar lewat pemutar resmi YouTube. Tidak ada lagu yang
// disimpan di Reka. Untuk menambah pilihan, salin 11 huruf setelah "v=" dari
// link videonya, lalu pakai sebagai id.
export const KELOMPOK_YOUTUBE = [
  {
    nama: "Pop Indonesia",
    lagu: [
      {
        id: "j1xQzsrorVQ",
        judul: "Bermuara",
        penyanyi: "Rizky Febian, Mahalini",
      },
      {
        id: "ZeFpigRaXbI",
        judul: "Lagu Pernikahan Kita",
        penyanyi: "Tiara Andini, Arsy Widianto",
      },
      {
        id: "g0c7FeMn5lE",
        judul: "bergema sampai selamanya",
        penyanyi: "Nadhif Basalamah",
      },
      {
        id: "jia3fhBQ8qI",
        judul: "penjaga hati",
        penyanyi: "Nadhif Basalamah",
      },
      { id: "o25_Tn8BnFM", judul: "Anugerah Terindah", penyanyi: "Andmesh" },
      { id: "8qfift1J6c8", judul: "Sampai Jadi Debu", penyanyi: "Banda Neira" },
      { id: "Rm8UZWKFC2Y", judul: "Muara", penyanyi: "Adera" },
      {
        id: "xnrFiwjyr-o",
        judul: "Masa Ini, Nanti, dan Masa Indah Lainnya",
        penyanyi: "Nuca",
      },
      { id: "7lrj5eSaf4g", judul: "Bernaung", penyanyi: "Feby Putri" },
      { id: "mVvURu1SPQw", judul: "Badai Pelangi", penyanyi: "Sewindu" },
      {
        id: "xsHt1zf5lV4",
        judul: "Satu Shaf di Belakangku",
        penyanyi: "Arvian Dwi",
      },
      {
        id: "BqFEtDsTUrQ",
        judul: "The Way You Look at Me",
        penyanyi: "Nyoman Paul, Andi Rianto",
      },
      { id: "V6cQ4LyvOgg", judul: "1000X", penyanyi: "Ghea Indrawari" },
    ],
  },
  {
    nama: "Lagu Jawa",
    lagu: [
      { id: "HpyfxFYVZwk", judul: "Pujaningsih", penyanyi: "Wisnu Jaya" },
      { id: "siQuFHeQFv8", judul: "Dayasmara", penyanyi: "Wisnu Jaya" },
      { id: "3HjPJTkSCFU", judul: "Kabagyan", penyanyi: "Sadewok" },
      { id: "7-6zKnLlt8Q", judul: "Dahlia", penyanyi: "Sadewok, Wanadwika" },
      {
        id: "lHFOzj1_suE",
        judul: "Sinarengan",
        penyanyi: "Denny Caknan, Bella Bonita",
      },
      { id: "TGzpx4kz9Pc", judul: "Kusuma Wijaya", penyanyi: "Pawestri" },
      {
        id: "4ITA_m4S52U",
        judul: "Asmaranala",
        penyanyi: "Hadis NW, Titania Wilis",
      },
      {
        id: "ToH52TmF0vg",
        judul: "Smaragita",
        penyanyi: "Adif Marhaendra, Linda Adista",
      },
    ],
  },
  {
    nama: "Lagu Barat",
    lagu: [
      {
        id: "06-XXOTP3Gc",
        judul: "Beautiful in White",
        penyanyi: "Shane Filan",
      },
      {
        id: "4tf0ZjN1UPE",
        judul: "Nothing's Gonna Change My Love for You",
        penyanyi: "George Benson",
      },
      { id: "2Vv-BfVoq4g", judul: "Perfect", penyanyi: "Ed Sheeran" },
      { id: "lp-EO5I60KA", judul: "Thinking Out Loud", penyanyi: "Ed Sheeran" },
      { id: "450p7goxZqg", judul: "All of Me", penyanyi: "John Legend" },
      {
        id: "rtOvBOTyX00",
        judul: "A Thousand Years",
        penyanyi: "Christina Perri",
      },
      {
        id: "Y2E71oe0aSM",
        judul: "10,000 Hours",
        penyanyi: "Dan + Shay, Justin Bieber",
      },
      {
        id: "SbEuCjx9tU4",
        judul: "Can't Help Falling in Love, versi keroncong",
        penyanyi: "Line Music",
      },
    ],
  },
  {
    nama: "Lagu Korea",
    lagu: [
      {
        id: "7MPHlqNhh4M",
        judul: "Will You Marry Me",
        penyanyi: "Lee Seung Gi",
      },
      { id: "ToASX6axGuw", judul: "You Are My Everything", penyanyi: "Gummy" },
      {
        id: "1q_t6RNuH8c",
        judul: "Every Day, Every Moment",
        penyanyi: "Paul Kim",
      },
    ],
  },
];

export const LAGU_YOUTUBE = KELOMPOK_YOUTUBE.flatMap((k) => k.lagu);

// Nilai di pilihan lagu: "yt:<id video>", atau "yt:" kalau linknya ditempel sendiri
export const AWALAN_YOUTUBE = "yt:";

const SITUS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "www.youtube-nocookie.com",
];
const POLA_ID = /^[\w-]{11}$/;

// Tiga pengganti untuk lagu YouTube yang tidak bisa diputar, didahulukan yang
// sekelompok. daftar berisi lagu dari katalog.
export function saranPengganti(daftar, nilaiHilang, gagal = []) {
  const kelompok = daftar.find((l) => l.nilai === nilaiHilang)?.kelompok;
  const boleh = daftar.filter(
    (l) => l.nilai !== nilaiHilang && !gagal.includes(l.nilai),
  );
  return [
    ...boleh.filter((l) => l.kelompok === kelompok),
    ...boleh.filter((l) => l.kelompok !== kelompok),
  ].slice(0, 3);
}

// Mengambil id video dari link YouTube. Selain link YouTube hasilnya null.
export function idDariTautan(tautan) {
  const teks = tautan.trim();
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(teks) ? teks : `https://${teks}`);
  } catch {
    return null;
  }
  const bagian = url.pathname.split("/").filter(Boolean);
  let id = null;
  if (url.hostname === "youtu.be") id = bagian[0];
  else if (SITUS.includes(url.hostname))
    id = ["embed", "shorts", "live"].includes(bagian[0])
      ? bagian[1]
      : url.searchParams.get("v");
  return POLA_ID.test(id ?? "") ? id : null;
}

let janjiApi = null;

// Kode YouTube baru dimuat saat dibutuhkan, jadi halaman depan tetap ringan
export function muatYouTube() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  janjiApi ??= new Promise((selesai, gagal) => {
    const sebelumnya = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      sebelumnya?.();
      selesai(window.YT);
    };
    const skrip = document.createElement("script");
    skrip.src = "https://www.youtube.com/iframe_api";
    skrip.async = true;
    skrip.onerror = () => {
      janjiApi = null;
      skrip.remove();
      gagal(new Error("YouTube tidak bisa dimuat"));
    };
    document.head.append(skrip);
  });
  return janjiApi;
}

export function pesanGagal(kode) {
  if (kode === 101 || kode === 150)
    return "Pemilik video ini tidak mengizinkannya diputar di web lain. Pilih video lain.";
  if (kode === 2 || kode === 100)
    return "Videonya tidak ditemukan atau sudah dihapus. Pilih video lain.";
  return "Lagu YouTube tidak bisa diputar. Cek internet, atau pilih video lain.";
}
