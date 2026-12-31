import { uraiJawaban } from "../bantuan";
import { BERBUNGA } from "../kelompok";
import { rupiah } from "../paket";

// Oyen menjawab dari data website sendiri: tema, paket, harga, dan halaman
// Bantuan. Urutannya: rapikan kalimatnya, kenali maksudnya lewat ATURAN, cari
// tema, lalu cari di Bantuan. Kalau tidak yakin, dia bilang belum tahu.

// Singkatan dan bahasa chat
const SINGKATAN = Object.entries({
  tidak: "gak ga g nggak ngga enggak engga tdk tak kagak ndak nda",
  berapa: "brp brapa berapaan brpa",
  gimana: "gmn gmana bgmn bagaimana gimn",
  yang: "yg",
  untuk: "utk untk",
  sudah: "udh udah dah sdh",
  belum: "blm blum",
  kalau: "klo kalo kl klu",
  dimana: "dmn mana",
  kapan: "kpn",
  bisa: "bs bsa",
  saja: "aja doang doank aj sj",
  dengan: "dgn dg",
  kenapa: "knp napa mengapa",
  hari: "hr",
  bulan: "bln",
  terus: "trs trus",
  transfer: "tf trf",
  aplikasi: "apk app",
  sandi: "password pasword pw katasandi",
  whatsapp: "wa watsap whatsap wotsap",
  tema: "template templet tamplate templatenya model themes theme design",
  desain: "disain",
  foto: "photo photos poto gambar",
  lagu: "musik music song songs",
  rekabooth: "photobooth fotobooth booth boot photobox",
  rekavoice: "voice voicenote",
  galerymanten: "gallerymanten galerimanten galery gallery",
  diskon: "discount potongan",
  harga: "hrg biaya tarif ongkos hargaya",
  undangan: "undgn undngan invitation invitations",
  minimalis: "minimalist simpel simple sederhana polos polosan clean",
  bunga: "floral flower flowers kembang bungabunga",
  komik: "kartun anime manga comic cartoon",
  adat: "tradisional traditional daerah",
  islami: "islam islamic muslim muslimah syari hijab",
  elegan: "elegant mewah luxurious",
  lucu: "unik gaul kekinian playful funny",
  jawa: "javanese solo",
  sunda: "sundanese",
  bali: "balinese",
}).reduce((peta, [baku, lain]) => {
  for (const l of lain.split(" ")) peta[l] = baku;
  return peta;
}, {});

// Kata penting yang salah ketiknya dibetulkan
const PENTING =
  "harga bayar undangan aktif revisi transfer rekening promo diskon paket basic classic premium luxury rekabooth rekavoice whatsapp perpanjang tayang minimalis bunga komik islami sunda betawi minang aplikasi google drive admin berapa kapan daftar checkout keranjang invoice gratis testimoni ucapan amplop".split(
    " ",
  );
const AMAN = new Set(
  "sayang barang harta tinggal tanggal bunda bayam kapal kapak pakai paling pasang datang tamat adain hadir murah ulang gratisan pakek belajar".split(
    " ",
  ),
);
function jarak(a, b) {
  let baris = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const baru = [i];
    for (let j = 1; j <= b.length; j++)
      baru[j] = Math.min(
        baris[j] + 1,
        baru[j - 1] + 1,
        baris[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    baris = baru;
  }
  return baris[b.length];
}
function betulkan(k) {
  if (k.length < 5 || AMAN.has(k) || PENTING.includes(k)) return k;
  // Berimbuhan, misalnya "bayarnya" atau "aktifkan"
  if (PENTING.some((p) => k.startsWith(p) || k.endsWith(p))) return k;
  const batas = k.length > 7 ? 2 : 1;
  return (
    PENTING.find(
      (p) => p[0] === k[0] && p.length > 4 && jarak(k, p) <= batas,
    ) ?? k
  );
}
const urai = (teks) =>
  teks
    .toLowerCase()
    .normalize("NFKD")
    .replace(/reka (booth|voice)/g, "reka$1")
    .replace(
      /(tanpa|gak pakai|tidak pakai|without|no) (foto|photos?)/g,
      "tanpafoto",
    )
    .replace(/(\w+)2\b/g, "$1")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((k) => SINGKATAN[k] ?? k)
    // "musiknya" dan "fotoku" dibaca musik dan foto
    .map((k) =>
      k.length > 5 && !/^(ketemu|bertemu)$/.test(k)
        ? k.replace(/(nya|ku|mu)$/, "")
        : k,
    )
    .map((k) => SINGKATAN[k] ?? k)
    .map(betulkan);

// Kata sambung yang tidak menentukan maksud
const LEWAT = new Set(
  "yang dan di ke dari untuk apa itu ini ada tidak bisa kah aku saya kamu kalian mau cari mencari carikan tolong dong sih ya kak min oyen reka gimana cara kalau dengan pakai buat punya boleh tahu tau berapa saja juga lagi nih deh kok nanti sama terus atau undangan the a an is are to of for in on i you do does can how what with my me have any want find show please there which".split(
    " ",
  ),
);

const cocok = (a, b) =>
  a === b ||
  (Math.min(a.length, b.length) > 3 &&
    Math.abs(a.length - b.length) < 4 &&
    (b.startsWith(a) || a.startsWith(b)));

const KELOMPOK = {
  adat: (t) => t.kategori === "Adat",
  bunga: (t) => BERBUNGA.includes(t.id),
  komik: (t) => ["Anime", "Kartun"].includes(t.kategori),
  minimalis: (t) => t.kategori === "Minimalis",
  lucu: (t) => t.kategori === "Zaman now",
  alam: (t) => t.kategori === "Nature",
  nature: (t) => t.kategori === "Nature",
  kebun: (t) => t.kategori === "Nature" || t.id === "tamansari",
  outdoor: (t) => t.kategori === "Nature" || t.id === "tamansari",
  garden: (t) => t.kategori === "Nature" || t.id === "tamansari",
  islami: (t) => t.kategori === "Islami",
  elegan: (t) => t.kategori === "Elegan" || t.tarif?.kelas.id === "luxury",
  tanpafoto: (t) => t.kategori === "Tanpa foto" || t.id === "mihrab",
  gelap: (t) => ["temaram", "seulanga", "ronce"].includes(t.id),
};
const NAMA_KELOMPOK = {
  adat: ["adat", "traditional"],
  bunga: ["bunga", "floral"],
  komik: ["komik", "comic"],
  minimalis: ["minimalis", "minimalist"],
  lucu: ["zaman now", "playful"],
  alam: ["alam", "nature"],
  nature: ["alam", "nature"],
  kebun: ["pesta kebun", "garden"],
  outdoor: ["alam terbuka", "outdoor"],
  garden: ["pesta kebun", "garden"],
  islami: ["islami", "Islamic"],
  elegan: ["elegan", "elegant"],
  gelap: ["bernuansa gelap", "dark"],
  tanpafoto: ["tanpa foto", "photo-free"],
};
// Kata di nama tema yang juga sering dipakai sehari-hari
const UMUM = new Set(
  "lagi ramai satu unggahan grup keluarga dua huruf segera tayang perdana foto studio baru rilisan jam gedung kita terakhir taman hitam bunga".split(
    " ",
  ),
);
// Yang sering ditanyakan, tapi temanya memang belum ada
const BELUM_ADA =
  /\b(papua|maluku|ambon|manado|minahasa|bugis|makassar|sulawesi|gorontalo|toraja utara|ntt|ntb|lombok|sasak|flores|sumba|madura|nias|tionghoa|chinese|china|india|arab|korea|jepang|disney|rustic|boho|vintage|pantai|laut|galaksi|kristen|katolik|hindu|buddha)\b/;

const WARNA = new Set(
  "hijau merah biru ungu kuning emas putih hitam gading marun".split(" "),
);

function cariTema(kata, t, semua) {
  const kelompok = kata.filter((k) => Object.hasOwn(KELOMPOK, k));
  const warna = kata.filter((k) => WARNA.has(k));
  const hasil = semua
    .map((x) => {
      const nama = urai(x.nama);
      const asal = urai(x.asal ?? "").filter((a) => a !== "adat");
      const pasNama =
        (` ${t} `.includes(` ${nama.join(" ")} `) &&
          !(nama.length === 1 && UMUM.has(nama[0]))) ||
        nama.some((n) => !UMUM.has(n) && n.length > 3 && kata.includes(n));
      const pasAsal = asal.some((a) => kata.includes(a));
      // Warna dicari di cerita temanya
      const cerita = warna.length ? urai(x.cerita ?? "") : [];
      const pasWarna = warna.some((w) => cerita.includes(w));
      const pasKelompok = kelompok.filter((k) => KELOMPOK[k](x)).length;
      return {
        x,
        n:
          (pasNama ? 20 : 0) +
          (pasAsal ? 10 : 0) +
          pasKelompok * 5 +
          (pasWarna ? 4 : 0),
      };
    })
    .filter((h) => h.n);
  const puncak = Math.max(0, ...hasil.map((h) => h.n));
  // Nama atau daerah yang tepat mengalahkan suasana yang umum
  const batas = puncak >= 10 ? 10 : puncak;
  return {
    kelompok: kelompok[0],
    tepat: puncak >= 10,
    isi: hasil
      .filter((h) => h.n >= batas)
      .sort((a, b) => b.n - a.n)
      .map((h) => h.x),
  };
}

// Kalimat pertama yang muat, supaya gelembungnya tidak penuh
export function ringkas(teks, maks = 190) {
  let hasil = "";
  for (const k of teks.split(/(?<=[.!?])\s+/)) {
    if (hasil && (hasil + k).length > maks) break;
    hasil += `${hasil ? " " : ""}${k}`;
  }
  return hasil.trim();
}
// Isi lengkap satu pertanyaan Bantuan. Larik di dalamnya berupa langkah.
export const isiLengkap = (t) =>
  t.jawab
    ? uraiJawaban(t.jawab)
    : [
        ...(t.teks ?? []),
        ...(t.status ?? []).map(([nama, arti]) => `${nama}: ${arti}`),
        ...(t.langkah ? [t.langkah] : []),
      ];
const isiSingkat = (t) =>
  ringkas(
    isiLengkap(t)
      .map((b) => (Array.isArray(b) ? b.slice(0, 2).join(" ") : b))
      .join(" "),
  );

const dan = (daftar, k) =>
  daftar.length < 2
    ? daftar.join("")
    : `${daftar.slice(0, -1).join(", ")} ${k("dan", "and")} ${daftar.at(-1)}`;
// "Basic dan Classic 3 bulan, Premium dan Luxury 6 bulan"
function perPaket(paket, nilai, k) {
  const peta = new Map();
  for (const p of paket) {
    const n = nilai(p);
    peta.set(n, [...(peta.get(n) ?? []), p.nama]);
  }
  if (peta.size === 1)
    return `${k("Semua paket", "Every package")} ${[...peta.keys()][0]}`;
  return [...peta].map(([n, nama]) => `${dan(nama, k)} ${n}`).join("; ");
}

const WAKTU =
  /\b(berapa (lama|bulan|hari|minggu|tahun)|sampai kapan|lama|durasi|masa|jangka|how long|months?)\b/;

// Maksud pertanyaan, dari yang paling khusus. r: semua pola harus ada di
// kalimatnya. bukan: pola yang membatalkan. b: nama jawabannya di Bantuan.
const ATURAN = [
  // Obrolan
  {
    id: "salam",
    r: [
      /^(halo|hai|hi|hello|hey|hei|assalamualaikum|p|permisi|(selamat )?(pagi|siang|sore|malam))( (oyen|kak|min|semua|juga|ya))*$/,
    ],
    pose: "lambai",
    teks: (k) =>
      k(
        "Hai juga! Mau cari tema, tanya harga, atau cara pesan?",
        "Hi there! Themes, prices, or how to order?",
      ),
    usul: ["tema", "harga", "pesan"],
  },
  {
    id: "terimakasih",
    r: [
      /\b(makasih|terimakasih|terima kasih|thanks?|thx|tengkyu|mantap|oke sip)\b/,
    ],
    pose: "manja",
    teks: (k) =>
      k("Sama-sama! Oyen senang bisa bantu.", "You're welcome! Happy to help."),
  },
  {
    id: "siapa",
    r: [
      /\b(siapa (kamu|oyen|nama)|(kamu|oyen) (itu )?siapa|who are you|your name|nama kamu)\b/,
    ],
    pose: "sorak",
    teks: (k) =>
      k(
        "Aku Oyen, kucing pemandu di Reka. Hobiku tidur, makan, dan melihat orang menikah.",
        "I'm Oyen, Reka's guide cat. I like naps, snacks, and weddings.",
      ),
  },
  {
    id: "robot",
    r: [/\b(kamu|oyen|you)\b.*\b(robot|ai|asli|manusia|bot|real|human)\b/],
    pose: "sorak",
    teks: (k) =>
      k(
        "Aku kucing virtual, bukan manusia. Jawabanku dari catatan Reka. Yang rumit, admin yang bantu.",
        "I'm a virtual cat, not a person. My answers come from Reka's notes, and our team handles the rest.",
      ),
  },
  {
    id: "kabar",
    r: [/\b(apa kabar|lagi apa|sudah makan|how are you)\b/],
    pose: "sorak",
    teks: (k) =>
      k(
        "Baik! Baru habis makan ikan. Kamu sendiri, persiapan nikahnya lancar?",
        "Great! Just had some fish. How is the wedding planning going?",
      ),
  },
  {
    id: "gemas",
    r: [
      /\b(oyen|kucing|kamu|cat|you)\b.*\b(lucu|imut|gemas|gemes|cute|sayang|pintar|hebat)\b|^(imut|gemas|gemes|gemoy|love you)$/,
    ],
    bukan: /\btema\b/,
    pose: "manja",
    teks: (k) => k("Aduh, Oyen jadi malu!", "Aww, you're making me blush!"),
  },
  {
    id: "kecewa",
    r: [
      /\b(bodoh|goblok|jelek|bego|tolol|payah|tidak (jelas|nyambung|pintar)|stupid|useless)\b/,
    ],
    pose: "bingung",
    teks: (k) =>
      k(
        "Maaf ya, Oyen masih belajar. Coba tulis dengan kata lain, atau langsung tanya admin.",
        "Sorry, I'm still learning. Try other words, or ask our team directly.",
      ),
    chat: true,
  },
  // Tentang Reka
  {
    id: "arti-reka",
    r: [/\b(arti|asal|makna|kenapa nama|meaning)\b.*\breka\b/],
    teks: (k) =>
      k(
        "Reka berarti menyusun dan merancang. Begitu juga undanganmu, disusun sampai pas dengan ceritamu.",
        "Reka means to arrange and design, just like your invitation.",
      ),
  },
  {
    id: "apa-reka",
    r: [/\b(apa (itu|sih)? ?reka|reka (itu )?apa|what is reka)\b/],
    teks: (k, { tema }) =>
      k(
        `Reka itu tempat membuat undangan nikah digital. Pilih dari ${tema.length} tema, isi datanya, lalu sebar lewat WhatsApp.`,
        `Reka makes digital wedding invitations. Pick from ${tema.length} themes, fill it in, and share it on WhatsApp.`,
      ),
    usul: ["tema", "harga", "pesan"],
  },
  {
    id: "admin",
    r: [
      /\b(admin|cs|customer service|kontak|hubungi|nomor (reka|whatsapp)|human|contact|support)\b/,
    ],
    bukan:
      /\b(dibuatkan|buatkan|dibikinkan|bikinkan|dibuatin|buatin|revisi|bayar|cek|dicek|lama|setuju|jasa|terima|bukti|undangan|made|make)\b/,
    pose: "tunjuk",
    teks: (k) =>
      k(
        "Bisa! Tekan Chat admin, nanti diteruskan ke WhatsApp admin Reka.",
        "Sure! Tap below and we'll take you to our team on WhatsApp.",
      ),
    chat: true,
  },
  {
    id: "aman",
    r: [
      /\b(aman|privasi|bocor|privacy|safe|secure)\b|\bdata\b.*\b(dijual|disimpan|disebar)\b/,
    ],
    teks: (k) =>
      k(
        "Aman. Datamu tidak dijual dan hanya dipakai untuk undanganmu. Undangan yang sudah tayang bisa dibuka siapa pun yang punya linknya.",
        "Yes. We never sell your data. Once live, anyone with the link can open the invitation.",
      ),
    tombol: (k) => [{ label: k("Baca privasi", "Privacy"), href: "/privasi" }],
  },
  {
    id: "percaya",
    r: [
      /\b(penipuan|penipu|tipu|nipu|scam|terpercaya|dipercaya|amanah|trusted)\b/,
    ],
    teks: (k) =>
      k(
        "Wajar kalau ragu. Kamu bisa mencoba gratis dulu, dan uangmu kembali penuh selama undangannya belum tayang.",
        "Fair question. Try it free first, and you get a full refund as long as it hasn't gone live.",
      ),
    tombol: (k) => [
      { label: k("Baca ketentuan", "Terms"), href: "/ketentuan" },
    ],
  },
  {
    id: "acara-lain",
    r: [
      /\b(ulang tahun|ultah|khitan\w*|sunatan|aqiqah|akikah|wisuda|syukuran|lamaran|tunangan|birthday|graduation)\b/,
    ],
    teks: (k) =>
      k(
        "Tema Reka sekarang dibuat untuk pernikahan. Untuk acara lain, tanya admin dulu, ya.",
        "Reka's themes are made for weddings. For other events, please ask our team.",
      ),
    chat: true,
  },
  {
    id: "hapus-akun",
    r: [/\b(hapus|menghapus|tutup|delete)\b/, /\b(akun|data|account)\b/],
    teks: (k) =>
      k(
        "Bisa. Hubungi admin dari email atau nomor WhatsApp yang terdaftar, nanti dibantu.",
        "Yes. Contact our team from your registered email or WhatsApp number.",
      ),
    chat: true,
  },
  {
    id: "fitur",
    r: [/\b(fitur\w*|features?|countdown|hitung mundur)\b/],
    teks: (k) =>
      k(
        "Ada nama tiap tamu, jawaban hadir, ucapan, peta, hitung mundur, lagu, galeri foto, dan amplop digital. Bisa ditambah RekaBooth, RekaVoice, dan GaleryManten.",
        "Guest names, RSVP, wishes, maps, countdown, music, gallery, and digital gifts. You can add RekaBooth, RekaVoice, and GaleryManten.",
      ),
    tombol: (k, c) => [c.lihatHarga],
  },
  // RekaBooth dan RekaVoice
  {
    id: "booth-gagal",
    b: "foto-tidak-masuk",
    r: [
      /\b(foto|rekabooth|drive)\b/,
      /\bdrive\b/,
      /\b(tidak|gagal|belum|hilang)\b/,
    ],
  },
  {
    id: "harga-booth",
    b: "harga-booth",
    r: [
      /\brekabooth\b/,
      /\b(harga|berapa|biaya|bayar|tarif|mahal|murah|price|cost|much)\b/,
    ],
    pose: "aha",
    teks: (k, { hargaBooth }) =>
      k(
        `RekaBooth ${rupiah(hargaBooth)} per template, sekali bayar. Namanya bisa diganti, tapi desainnya memakai yang ada.`,
        `RekaBooth is ${rupiah(hargaBooth)} per template, paid once. Pick one and add your names.`,
      ),
    tombol: () => [{ label: "RekaBooth", langkah: "booth" }],
  },
  {
    id: "cara-booth",
    b: "pakai-booth",
    r: [/\brekabooth\b/, /\b(gimana|cara|pasang|pakai|aktifkan|how|use)\b/],
  },
  {
    id: "booth",
    r: [/\brekabooth\b/],
    teks: (k, { hargaBooth }) =>
      k(
        `RekaBooth itu photobooth di HP tamu. Fotonya masuk ke Google Drive kamu. Harganya ${rupiah(hargaBooth)} per template.`,
        `RekaBooth is a photobooth on your guests' phones, saved to your Google Drive. ${rupiah(hargaBooth)} per template.`,
      ),
    tombol: () => [{ label: "RekaBooth", langkah: "booth" }],
  },
  {
    id: "galeri-manten",
    b: "galeri",
    r: [
      /\b(galerymanten|tamu)\b/,
      /\b(galerymanten|foto\w*)\b/,
      /\b(galerymanten|kirim|kumpul\w*|unggah|upload)\b/,
    ],
    pose: "aha",
    teks: (k, { hargaGaleri }) =>
      k(
        `GaleryManten itu kode QR untuk hari H. Tamu scan, pilih foto, lalu masuk ke Google Drive kamu. Harganya ${rupiah(hargaGaleri)} untuk satu undangan.`,
        `GaleryManten is a QR code for your big day. Guests scan it and send photos to your Google Drive. ${rupiah(hargaGaleri)} per invitation.`,
      ),
  },
  {
    id: "voice",
    b: "suara",
    r: [/\b(rekavoice|rekam|rekaman|titip suara|ucapan suara|pesan suara)\b/],
    pose: "aha",
    teks: (k, { hargaSuara }) =>
      k(
        `RekaVoice itu titipan suara dari tamu, masuk ke Google Drive kamu. Harganya ${rupiah(hargaSuara)} untuk satu undangan.`,
        `RekaVoice lets guests leave voice messages in your Google Drive. ${rupiah(hargaSuara)} per invitation.`,
      ),
  },
  {
    id: "setelah-bayar",
    b: "cara-bayar",
    r: [
      /\b(setelah|sudah|habis|abis|selesai|after)\b (di)?(bayar|transfer|lunas|pembayaran|paying|payment)\b/,
    ],
    bukan:
      /\b(belum|tidak|ganti|pindah|ubah|refund|kembali|batal|edit|revisi)\b/,
    teks: (k) =>
      k(
        "Kirim foto buktinya. Admin biasanya mengecek di hari yang sama. Setelah Lunas, lengkapi isinya, tekan Tayangkan, lalu sebar.",
        "Send the receipt. We usually check it the same day. Then complete your details, publish, and share.",
      ),
  },
  // Masa aktif
  {
    id: "habis",
    b: "habis",
    bukan: /\b(bayar|transfer|pesan|daftar|nikah|acara)\b/,
    r: [
      /\b(perpanjang\w*|memperpanjang|diperpanjang|extend|renew)\b|\b(habis|berakhir|kadaluarsa|kedaluwarsa|expired|lewat)\b.*\b(gimana|hilang|data|masih|bisa|hapus|terus)\b|\b(gimana|kalau|setelah|jika)\b.*\b(habis|berakhir|kadaluarsa|expired)\b|\b(data|isi|foto)\b.*\bhilang\b/,
    ],
    teks: (k) =>
      k(
        "Datanya tidak hilang. Setelah masa aktif habis, tamu tidak bisa membukanya lagi, tapi isinya tetap ada di akunmu. Mau diperpanjang? Hubungi admin.",
        "Nothing is lost. Guests can't open it anymore, but it all stays in your account. Our team can extend it.",
      ),
    chat: true,
  },
  {
    id: "masa-aktif",
    b: "masa-aktif",
    r: [
      /\b(masa|lama|berlaku|durasi|bertahan|kapan|berapa (bulan|hari|minggu|tahun)|how long|months?)\b/,
      /\b(aktif|tayang|berlaku|online|bertahan|dibuka|diakses|dilihat|undangan|paket|basic|classic|premium|luxury|link|stay|live|active|masa)\b/,
    ],
    bukan:
      /\b(jadi|selesai|proses\w*|buat|dibuat|bikin|dibikin|pengerjaan|pembuatan|mengerjakan|dicek|cek|konfirmasi|revisi|make|made|ready|promo)\b/,
    pose: "aha",
    teks: (k, { paket, p }) =>
      p
        ? k(
            `Paket ${p.nama} aktif ${p.masa_aktif_bulan} bulan, dihitung sejak undangan pertama kali tayang.`,
            `${p.nama} stays online for ${p.masa_aktif_bulan} months, counted from the day it goes live.`,
          )
        : k(
            `${perPaket(paket, (x) => `${x.masa_aktif_bulan} bulan`, k)}. Dihitung sejak undangan pertama kali tayang, bukan sejak bayar.`,
            `${perPaket(paket, (x) => `${x.masa_aktif_bulan} months`, k)}, counted from the day it goes live, not when you pay.`,
          ),
  },
  {
    id: "masa-aktif",
    b: "masa-aktif",
    r: [
      /\b\d+ (bulan|hari|tahun|months?)\b|\b(selamanya|permanen|forever)\b|\b(masih|tetap)\b.*\b(dibuka|diakses|dilihat|aktif)\b/,
    ],
    bukan: /\b(jadi|selesai|proses|dibuat|promo|acara)\b/,
    pose: "aha",
    teks: (k, { paket }) =>
      k(
        `Bisa dibuka selama masa aktifnya: ${perPaket(paket, (x) => `${x.masa_aktif_bulan} bulan`, k)}, sejak pertama kali tayang. Bisa diperpanjang lewat admin.`,
        `It stays open while active: ${perPaket(paket, (x) => `${x.masa_aktif_bulan} months`, k)}, from the day it goes live. Our team can extend it.`,
      ),
  },
  {
    id: "lama-jadi",
    r: [
      new RegExp(
        `${WAKTU.source}|\\b(hari ini|besok|cepat|kilat|express|mendadak|mendesak|sehari|langsung|kapan|keburu|lagi)\\b`,
      ),
      /\b(jadi|selesai|keburu|dicek|cek|dikonfirmasi|proses\w*|buat|dibuat|bikin|dibikin|pengerjaan|pembuatan|mengerjakan|make|made|ready)\b/,
    ],
    teks: (k) =>
      k(
        "Kalau isi sendiri, hasilnya langsung terlihat. Bukti bayar biasanya dicek di hari yang sama. Kalau dibuatkan admin, tanyakan waktunya ke admin, ya.",
        "Do it yourself and you see it right away. Payments are usually checked the same day. If we build it, ask our team for the timing.",
      ),
    chat: true,
  },
  // Kendala bayar dan akun
  {
    id: "belum-aktif",
    b: "belum-aktif",
    r: [
      /\b(sudah|habis|abis)\b.*\b(bayar|transfer|lunas|kirim bukti)\b/,
      /\b(belum|tidak)\b.*\b(aktif|tayang|jadi|bisa|muncul|masuk|lunas|konfirmasi|diproses|dicek)\b/,
    ],
    teks: (k) =>
      k(
        "Tenang. Kalau buktinya sedang dicek, biasanya selesai di hari yang sama. Kalau sudah Lunas, buka undanganmu dan tekan Tayangkan undangan.",
        "Don't worry. Receipts are usually checked the same day. Already paid? Open your invitation and tap publish.",
      ),
    chat: true,
  },
  {
    id: "salah-jumlah",
    b: "salah-jumlah",
    bukan: /\b(tulis|ketik|nama (mempelai|tamu|saya))\b/,
    r: [
      /\b(salah|kurang|lebih|beda|kelebihan|kekurangan)\b/,
      /\b(transfer|bayar|nominal|jumlah|pengirim)\b/,
    ],
    chat: true,
  },
  {
    id: "uang-kembali",
    b: "uang-kembali",
    r: [
      /\b(refund|uang kembali|kembali uang|balik uang|uang balik|dikembalikan|batal\w*|cancel|money back)\b/,
    ],
    teks: (k) =>
      k(
        "Bisa. Selama undangannya belum pernah tayang, uangmu kembali penuh. Setelah tayang tidak bisa.",
        "Yes. As long as it has never gone live, you get a full refund.",
      ),
  },
  {
    id: "bukti",
    b: "bukti-belum",
    r: [/\bbukti\b/],
  },
  {
    id: "sandi",
    b: "sandi",
    r: [
      /\b(sandi|lupa (akun|login)|reset|tidak bisa (masuk|login)|gagal (masuk|login)|forgot)\b/,
    ],
  },
  {
    id: "email",
    b: "email",
    r: [
      /\b(email|konfirmasi akun|verifikasi)\b/,
      /\b(tidak|belum|gagal|kirim|masuk|konfirmasi|verifikasi)\b/,
    ],
  },
  {
    id: "daftar",
    b: "daftar",
    r: [
      /\b(daftar|registrasi|register|sign up|bikin akun|buat akun|login|akun)\b/,
    ],
    bukan: /\b(tema|tamu|harga|desain|paket|hapus)\b/,
    teks: (k) =>
      k(
        "Daftarnya gratis. Isi email, nomor WhatsApp, dan kata sandi, lalu klik link konfirmasi di emailmu.",
        "Signing up is free. Enter your email, WhatsApp number, and a password, then confirm by email.",
      ),
    tombol: (k) => [{ label: k("Daftar", "Sign up"), href: "/register" }],
  },
  // Harga
  {
    id: "promo",
    b: "kode-promo",
    r: [/\b(promo|diskon|voucher|kupon|coupon|nego|kurangi)\b/],
    teks: (k, { paket }) => {
      const ada = paket.filter((x) => x.tarif.normal > x.tarif.harga);
      return ada.length
        ? k(
            `Ada! ${ada.map((x) => `${x.nama} jadi ${rupiah(x.tarif.harga)}`).join(", ")}. Kalau punya kode, pakai di Checkout.`,
            `Yes! ${ada.map((x) => `${x.nama} is now ${rupiah(x.tarif.harga)}`).join(", ")}. Got a code? Use it at checkout.`,
          )
        : k(
            "Sekarang belum ada promo umum. Kalau kamu punya kode promo, tulis di Checkout, ya.",
            "No general promo right now. If you have a code, enter it at checkout.",
          );
    },
  },
  {
    id: "gratis",
    r: [/\b(gratis|free|cuma cuma|coba|nyoba|mencoba|dicoba|trial|try)\b/],
    teks: (k, { murah }) =>
      k(
        `Mencoba dan mengisinya gratis. Kamu baru membayar saat undangannya siap disebar, mulai ${rupiah(murah)}.`,
        `Trying it and filling it in is free. You pay when it's ready to share, from ${rupiah(murah)}.`,
      ),
    tombol: (k) => [{ label: k("Coba gratis", "Try it free"), href: "/coba" }],
  },
  {
    id: "langganan",
    r: [
      /\b(langganan|perbulan|per bulan|tiap bulan|sekali bayar|subscription|monthly)\b/,
    ],
    teks: (k) =>
      k(
        "Bukan langganan. Cukup sekali bayar untuk satu undangan, tidak ada tagihan bulanan.",
        "No subscription. You pay once per invitation.",
      ),
    tombol: (k, c) => [c.lihatHarga],
  },
  {
    id: "tambahan-biaya",
    r: [/\b(harga|bayar)\b.*\b(tambahan|tersembunyi|lagi|lain)\b|\bhidden\b/],
    teks: (k) =>
      k(
        "Tidak ada biaya bulanan. Tambahan hanya kalau kamu mau memakai RekaBooth, RekaVoice, atau GaleryManten.",
        "No monthly fees. You only pay extra if you add RekaBooth, RekaVoice, or GaleryManten.",
      ),
    tombol: (k, c) => [c.lihatHarga],
  },
  {
    id: "jumlah-tamu",
    b: "nama-tamu",
    r: [
      /\btamu\b.*\b\d{2,}\b|\b\d{2,}\b (tamu|orang)\b|\b(tambah|nambah|menambah)\b.*\btamu\b/,
    ],
    teks: (k, { paket }) => {
      const ada = paket.filter((x) => x.batas_tamu);
      const bebas = paket.filter((x) => !x.batas_tamu).map((x) => x.nama);
      return k(
        `${ada.map((x) => `${x.nama} untuk ${x.batas_tamu} tamu`).join(", ")}${ada.length ? ". Lebih dari itu, pilih " : ""}${dan(bebas, k)}, tamunya tanpa batas.`,
        `${ada.map((x) => `${x.nama} is for ${x.batas_tamu} guests`).join(", ")}. ${dan(bebas, k)}: unlimited.`,
      );
    },
    tombol: (k, c) => [c.lihatHarga],
  },
  {
    id: "beda-paket",
    r: [
      /\b(beda|perbedaan|bedanya|banding\w*|bagusan|mending|isi paket|paket apa|dapat apa|fitur|jenis paket|pilihan paket|macam paket|difference|compare|included)\b/,
    ],
    bukan: /\b(tema|kelas|pindah|ganti)\b/,
    teks: (k, { paket, p, dua }) =>
      dua.length > 1
        ? dua
            .map((x) =>
              k(
                `${x.nama} ${rupiah(x.tarif.harga)}, ${x.batas_foto} foto, ${x.batas_tamu ? `${x.batas_tamu} tamu` : "tamu tanpa batas"}, ${x.revisi} revisi, ${x.masa_aktif_bulan} bulan.`,
                `${x.nama} is ${rupiah(x.tarif.harga)}, ${x.batas_foto} photos, ${x.batas_tamu ? `${x.batas_tamu} guests` : "unlimited guests"}, ${x.revisi} revisions, ${x.masa_aktif_bulan} months.`,
              ),
            )
            .join(" ")
        : p
          ? isiPaket(p, k)
          : k(
              `Yang beda jumlah foto, batas tamu, revisi, dan masa aktifnya. ${paket.map((x) => `${x.nama} ${x.batas_foto} foto dan ${x.masa_aktif_bulan} bulan`).join(", ")}.`,
              `They differ in photos, guests, revisions, and time online. ${paket.map((x) => `${x.nama}: ${x.batas_foto} photos, ${x.masa_aktif_bulan} months`).join("; ")}.`,
            ),
    tombol: (k, c) => [c.lihatHarga],
  },
  {
    id: "murah",
    r: [
      /\b(termurah|paling murah|murah|terjangkau|hemat|cheap\w*|termahal|paling (mahal|lengkap)|terlengkap)\b/,
    ],
    pose: "aha",
    teks: (k, { paket }) => {
      const urut = [...paket].sort((a, b) => a.tarif.harga - b.tarif.harga);
      return k(
        `Yang paling hemat ${urut[0].nama}, ${rupiah(urut[0].tarif.harga)}. Yang paling lengkap ${urut.at(-1).nama}, ${rupiah(urut.at(-1).tarif.harga)}.`,
        `The most affordable is ${urut[0].nama} at ${rupiah(urut[0].tarif.harga)}. The fullest is ${urut.at(-1).nama} at ${rupiah(urut.at(-1).tarif.harga)}.`,
      );
    },
    tombol: (k, c) => [c.lihatHarga],
  },
  {
    id: "ganti-kelas",
    b: "ganti-kelas",
    r: [
      /\b(pindah|ganti|upgrade|naik|turun|switch|change)\b/,
      /\b(paket|kelas|tema|package|basic|classic|premium|luxury)\b/,
    ],
    teks: (k) =>
      k(
        "Bisa. Sebelum dibayar bebas ganti tema. Setelah lunas, pindah ke paket yang lebih tinggi cukup bayar selisihnya.",
        "Yes. Switch freely before paying. After that, moving up only costs the difference.",
      ),
  },
  // Pembuatan dan isi
  {
    id: "dibuatkan",
    b: "dibuatkan",
    r: [
      /\b(dibuatkan|buatkan|dibikinkan|bikinkan|dibuatin|buatin|bikinin|dibikinin|diisiin|diisikan|isiin|isikan|terima (beres|jadi)|m(a|e)l(a|e)s|siapa yang (buat|bikin|isi|mengisi)|jasa|made for me|make it for me|your team)\b|\badmin\b.*\b(buat|bikin|isi)\w*/,
    ],
    teks: (k, { paket }) => {
      const bisa = paket.filter((x) => x.dibuatkan_admin);
      return k(
        `Bisa, ${
          bisa.length === paket.length
            ? "di semua paket"
            : `di paket ${dan(
                bisa.map((x) => x.nama),
                k,
              )}`
        }. Tekan Mau dibuatkan admin saja di halaman Buat undangan, isi datanya, lalu kirim ke WhatsApp admin. Revisinya: ${perPaket(bisa, (x) => `${x.revisi} kali`, k)}.`,
        `Yes. Choose our team when ordering, fill in your details, and send them on WhatsApp. Revisions: ${perPaket(bisa, (x) => `${x.revisi} times`, k)}.`,
      );
    },
  },
  {
    id: "setelah-tayang",
    b: "ubah-isi",
    r: [
      /\b(ubah|diubah|mengubah|ganti|diganti|edit|diedit|revisi|perbaiki|salah|change)\b/,
      /\b(setelah|sudah|habis|after)\b.*\b(tayang|disebar|sebar|jadi|dibagikan|live|bayar)\b/,
    ],
    teks: (k) =>
      k(
        "Setelah tayang, isinya dikunci. Kalau ada yang salah, admin yang membetulkan dan memakai jatah revisi paketmu. Linknya tetap sama.",
        "Once live, it's locked. If something is wrong, our team fixes it using your revisions. The link stays the same.",
      ),
  },
  {
    id: "revisi",
    b: "ubah-isi",
    r: [
      /\b(revisi|ubah|diubah|mengubah|edit|diedit|mengedit|revisions?|perbaiki|typo|(di)?undur|mundur|berubah|salah (tulis|ketik|nama|isi|tanggal|data)|ganti (nama|tanggal|isi|lokasi|jam))\b/,
    ],
    teks: (k, { paket, p }) =>
      p
        ? k(
            `Paket ${p.nama} dapat ${p.revisi} kali revisi admin. Kalau isi sendiri, bebas diubah sebelum tayang.`,
            `${p.nama} includes ${p.revisi} revisions by our team. Doing it yourself? Change it freely before it goes live.`,
          )
        : k(
            `Isi sendiri? Bebas diubah sebelum tayang. Kalau lewat admin: ${perPaket(paket, (x) => `${x.revisi} kali`, k)}.`,
            `Doing it yourself? Change it freely before it goes live. Our team revises too: ${perPaket(paket, (x) => `${x.revisi} times`, k)}.`,
          ),
  },
  {
    id: "foto-gagal",
    b: "foto-gagal",
    r: [
      /\bfoto\b/,
      /\b(gagal|tidak bisa|tidak mau|error|heic|ukuran|format)\b/,
    ],
  },
  {
    id: "belum-foto",
    r: [
      /\b(foto|prewed\w*)\b/,
      /\b(belum|tidak) (ada|punya|sempat|foto|prewed\w*)\b/,
    ],
    teks: (k) =>
      k(
        "Tenang, isi yang lain dulu. Fotonya bisa menyusul, asal foto sampulnya sudah ada sebelum tayang. Foto biasa dari HP juga boleh.",
        "No worries, fill in the rest first. You just need one main photo before it goes live.",
      ),
  },
  {
    id: "foto",
    r: [/\b(foto|galeri|video|gallery)\b/],
    bukan: /\b(tema|desain|tanpa|studio)\b/,
    teks: (k, { paket, p, t }) =>
      /\bvideo\b/.test(t)
        ? k(
            "Untuk video, tanya admin dulu, ya. Kalau foto, bisa sampai 16 di paket tertinggi.",
            "For videos, please ask our team first.",
          ).replace("16", Math.max(...paket.map((x) => x.batas_foto)))
        : p
          ? k(
              `Paket ${p.nama} bisa ${p.batas_foto} foto.`,
              `${p.nama} includes ${p.batas_foto} photos.`,
            )
          : k(
              `Jumlah fotonya: ${perPaket(paket, (x) => `${x.batas_foto} foto`, k)}.`,
              `Photos: ${perPaket(paket, (x) => `${x.batas_foto} photos`, k)}.`,
            ),
    tombol: (k, c) => [c.lihatHarga],
  },
  // Tamu
  {
    id: "hadir",
    r: [
      /\b(rsvp|hadir|kehadiran|konfirmasi datang|buku tamu|ucapan|doa|komentar|attend\w*|wishes)\b|\bsiapa\b.*\b(datang|dateng|hadir)\b|\b(tamu|orang)\b.*\b(datang|dateng)\b/,
    ],
    teks: (k) =>
      k(
        "Tamu bisa menjawab hadir atau tidak dan menulis ucapan. Semuanya terkumpul dan terhitung di akunmu.",
        "Guests can reply and leave wishes. Everything is collected in your account.",
      ),
  },
  {
    id: "link-gagal",
    b: "link-gagal",
    r: [
      /\b(link|undangan|tamu)\b/,
      /\b(tidak bisa (dibuka|buka|diakses)|error|gagal dibuka|tidak terbuka)\b/,
    ],
  },
  {
    id: "tamu-aplikasi",
    b: "tamu-aplikasi",
    r: [
      /\b(tamu|guests?)\b/,
      /\b(aplikasi|install|instal|download|daftar|pasang|login)\b/,
    ],
  },
  {
    id: "wa-otomatis",
    b: "wa-otomatis",
    r: [
      /\b(otomatis|sekaligus|massal|semua|auto\w*)\b/,
      /\b(kirim|terkirim|whatsapp|sebar)\b/,
    ],
    teks: (k) =>
      k(
        "Pesannya sudah disiapkan untuk tiap tamu, tapi tombol kirimnya tetap kamu yang tekan di WhatsApp. Itu lebih aman untuk nomormu.",
        "Each message is ready for you, but you tap send in WhatsApp yourself. It keeps your number safe.",
      ),
  },
  {
    id: "jumlah-tamu",
    b: "nama-tamu",
    r: [
      /\b(berapa|batas|maksimal|jumlah|max|kapasitas|unlimited|how many|banyak)\b/,
      /\b(tamu|orang|guests?)\b/,
    ],
    bukan: /\b(kirim|sebar|whatsapp|harga|tema|blast)\b/,
    teks: (k, { paket, p }) => {
      const nilai = (x) =>
        x.batas_tamu
          ? k(`${x.batas_tamu} tamu`, `${x.batas_tamu} guests`)
          : k("tanpa batas", "unlimited");
      return p
        ? k(
            `Paket ${p.nama} untuk ${nilai(p)}.`.replace(
              "untuk tanpa batas",
              "tamunya tanpa batas",
            ),
            `${p.nama}: ${nilai(p)}.`,
          )
        : k(
            `Jumlah tamunya: ${perPaket(paket, nilai, k)}.`,
            `Guests: ${perPaket(paket, nilai, k)}.`,
          );
    },
    tombol: (k, c) => [c.lihatHarga],
  },
  {
    id: "sosmed",
    r: [
      /\b(ig|instagram|facebook|fb|tiktok|telegram|line|sosmed|story|status)\b/,
    ],
    bukan: /\b(akun|reka)\b/,
    teks: (k) =>
      k(
        "Bisa. Undanganmu berupa link, jadi bisa dibagikan di mana saja, termasuk Instagram dan status WhatsApp.",
        "Yes. Your invitation is a link, so you can share it anywhere, Instagram included.",
      ),
  },
  {
    id: "wa",
    b: "wa",
    r: [
      /\b(kirim|sebar|disebar|menyebar|blast|bagikan|share|send|whatsapp|excel)\b/,
    ],
    teks: (k) =>
      k(
        "Buka menu WA Blast, unggah daftar tamu dari Excel, lalu kirim lewat WhatsApp kamu. Nama tamu dan linknya terpasang sendiri.",
        "Upload your guest list from Excel, then send each one from your WhatsApp. Names and links are filled in for you.",
      ),
  },
  {
    id: "nama-tamu",
    b: "nama-tamu",
    r: [/\bnama tamu\b|\b(tamu|guest)\b.*\bnama\b/],
  },
  {
    id: "rekening",
    b: "rekening",
    r: [
      /\b(amplop|hadiah|kado|angpao|angpau|gift|sumbangan)\b|\b(pasang|taruh|tambah|lebih dari satu|isi)\b.*\b(rekening|qris)\b/,
    ],
    teks: (k) =>
      k(
        "Bisa pasang amplop digital, sampai 8 rekening atau e-wallet, termasuk gambar QRIS.",
        "Yes, you can add up to 8 accounts or e-wallets, including a QRIS image.",
      ),
  },
  {
    id: "lokasi",
    r: [/\b(maps|peta|lokasi acara|alamat acara|google maps|map)\b/],
    teks: (k) =>
      k(
        "Bisa. Isi nama tempat dan alamat acaranya, tamu tinggal menekan tombol petanya.",
        "Yes. Add the venue and your guests can open it in Maps.",
      ),
  },
  {
    id: "musik-bunyi",
    b: "musik",
    r: [/\b(lagu|suara)\b/, /\b(tidak|gagal|kenapa|belum|not)\b/],
  },
  {
    id: "lagu",
    r: [/\blagu\b/],
    teks: (k, { lagu }) =>
      k(
        `Bisa pilih lagunya sendiri${lagu ? `, ada ${lagu} pilihan` : ""}. Mau lagu lain? Tanya admin dulu, karena lagu ada izinnya.`,
        `You can pick the song${lagu ? ` from ${lagu} choices` : ""}. For another one, ask our team first.`,
      ),
  },
  {
    id: "alamat-link",
    r: [/\b(domain|alamat (link|web|undangan)|nama link|url|custom link)\b/],
    teks: (k) =>
      k(
        "Linknya memakai namamu dan pasangan. Alamatnya bisa kamu ubah di halaman undangan.",
        "The link uses your names, and you can edit it on your invitation page.",
      ),
  },
  {
    id: "cetak",
    r: [/\b(cetak|fisik|print|kertas|pdf)\b/],
    teks: (k) =>
      k(
        "Reka khusus undangan digital. Untuk versi cetak, coba tanya admin dulu, ya.",
        "Reka makes digital invitations. For print, please ask our team.",
      ),
    chat: true,
  },
  // Pesan dan bayar
  {
    id: "pasang",
    b: "pasang",
    bukan: /\b(laptop|komputer|pc|browser)\b/,
    r: [
      /\b(aplikasi|install|instal|download|unduh|playstore|play store|appstore|iphone|android)\b/,
    ],
    teks: (k) =>
      k(
        "Reka bisa dipasang di HP langsung dari browser, tanpa Play Store. Buka halaman pasang, lalu ikuti langkahnya.",
        "You can install Reka right from your browser, no store needed.",
      ),
    tombol: (k) => [{ label: k("Cara pasang", "Install"), href: "/aplikasi" }],
  },
  {
    id: "perangkat",
    r: [/\b(laptop|komputer|pc|browser|tablet|ipad)\b/],
    teks: (k) =>
      k(
        "Bisa. Reka dibuka dari browser, jadi jalan di HP, tablet, dan laptop dengan akun yang sama.",
        "Yes. Reka runs in the browser, so it works on phones, tablets, and laptops.",
      ),
  },
  {
    id: "bayar",
    b: "cara-bayar",
    r: [
      /\b(bayar|pembayaran|membayar|transfer|qris|dana|gopay|ovo|shopeepay|kartu kredit|cicil\w*|dicicil|nyicil|cod|dp|rekening|checkout|keranjang|payment|pay)\b/,
    ],
    teks: (k, { t }) =>
      /\b(cicil\w*|dicicil|nyicil|dp|cod|kartu kredit)\b/.test(t)
        ? k(
            "Belum bisa. Pembayarannya sekali lewat transfer bank, e-wallet, atau QRIS.",
            "Not yet. Payment is a single bank, e-wallet, or QRIS transfer.",
          )
        : k(
            "Buka Keranjang, tekan Checkout, lalu transfer lewat bank, e-wallet, atau QRIS. Kirim buktinya, biasanya dicek di hari yang sama.",
            "Go to checkout and transfer by bank, e-wallet, or QRIS. Send the receipt and we usually check it the same day.",
          ),
  },
  {
    id: "pesan",
    b: "pesan-sendiri",
    r: [
      /\b(pesan|memesan|order|beli|booking|mulai|langkah|tutorial|alur|caranya)\b|\b(cara|gimana)\b.*\b(buat|bikin|membuat|pakai|isi)\b|^(cara|gimana cara)$/,
    ],
    bukan: /\btema\b.*\bapa\b/,
    teks: (k) =>
      k(
        "Pilih tema, isi datanya, checkout, bayar, lalu tayangkan. Bayarnya nanti, saat sudah cocok.",
        "Pick a theme, fill it in, check out, pay, then publish. You pay once you're happy with it.",
      ),
    tombol: (k) => [
      { label: k("Cara pesan", "How it works"), href: "/cara-pesan" },
    ],
  },
  {
    id: "hapus",
    b: "hapus",
    r: [/\b(hapus|menghapus|delete|remove)\b/],
  },
];

const isiPaket = (p, k) =>
  k(
    `Paket ${p.nama} ${rupiah(p.tarif.harga)}. Dapat ${p.batas_foto} foto, ${p.batas_tamu ? `${p.batas_tamu} tamu` : "tamu tanpa batas"}, ${p.revisi} kali revisi admin, dan aktif ${p.masa_aktif_bulan} bulan.`,
    `${p.nama} is ${rupiah(p.tarif.harga)}, with ${p.batas_foto} photos, ${p.batas_tamu ? `${p.batas_tamu} guests` : "unlimited guests"}, ${p.revisi} revisions, and ${p.masa_aktif_bulan} months online.`,
  );

// Pertanyaan lanjutan seperti "kalau premium?" meneruskan topik sebelumnya
const LANJUTAN = {
  "masa-aktif": "masa aktif",
  foto: "berapa foto",
  "jumlah-tamu": "berapa batas tamu",
  revisi: "revisi",
  harga: "harga",
  "harga-booth": "harga",
  "daftar-tema": "tema",
  tema: "tema",
};

// Tombol pilihan cepat. Isinya langsung ditanyakan ke Oyen.
const USUL = {
  tema: ["Tema apa saja?", "What themes are there?"],
  adat: ["Tema adat", "Traditional"],
  bunga: ["Tema bunga", "Floral"],
  minimalis: ["Minimalis", "Minimalist"],
  lucu: ["Yang unik", "Playful"],
  harga: ["Harganya berapa?", "How much is it?"],
  pesan: ["Cara pesan", "How to order"],
  masa: ["Masa aktifnya?", "How long is it live?"],
  bayar: ["Cara bayar", "How to pay"],
};

const UMUM_BANTUAN = new Set(
  "paket tamu nama foto salah kirim baru semua admin orang bikin".split(" "),
);
function cariBantuan(kata, bantuan) {
  let terbaik = null;
  for (const t of bantuan) {
    const judul = urai(t.tanya);
    const isi = urai(isiLengkap(t).flat().join(" "));
    let kena = 0;
    let n = 0;
    for (const x of kata) {
      if (judul.some((j) => cocok(x, j))) {
        kena++;
        n += 3;
      } else if (isi.some((j) => cocok(x, j))) {
        kena++;
        n += 1;
      }
    }
    if (n > (terbaik?.n ?? 0)) terbaik = { t, n, bagian: kena / kata.length };
  }
  // Sebagian besar kata harus ada, dan satu kata umum saja tidak cukup
  if (kata.length < 2 && UMUM_BANTUAN.has(kata[0])) return null;
  return terbaik && terbaik.bagian >= 0.6 && terbaik.n >= 3 ? terbaik.t : null;
}

// Hasilnya: teks yang diucapkan, pose, tema yang ditampilkan, tombol, usul
// pertanyaan, dan penuh (jawaban lengkap yang dibuka di gelembungnya).
// lalu: id jawaban sebelumnya.
export function jawab(tanya, { katalog, bantuan, kata: k }, lalu) {
  const { hargaBooth, hargaSuara, hargaGaleri } = katalog;
  const paket = katalog.paket;
  const tema = katalog.tema.filter((x) => x.siap);
  let semua = urai(tanya);
  const dua = paket.filter((x) => semua.includes(x.nama.toLowerCase()));
  const p = dua[0];
  const lihatHarga = {
    label: k("Lihat harga", "See pricing"),
    langkah: "harga",
  };
  const usul = (daftar) =>
    daftar.map((u) => k(USUL[u][0], USUL[u][1])).filter(Boolean);
  let kata = semua.filter((x) => !LEWAT.has(x));
  if (!semua.length)
    return {
      id: "kosong",
      pose: "dengar",
      teks: k(
        "Tulis satu kata saja boleh, misalnya bunga, harga, atau bayar.",
        "One word is enough, like flowers, price, or payment.",
      ),
      usul: usul(["tema", "harga", "pesan"]),
    };
  if (
    LANJUTAN[lalu] &&
    semua.length < 6 &&
    (/^(kalau|terus|yang|lalu|how about|what about|and)\b/.test(
      semua.join(" "),
    ) ||
      (p && kata.every((x) => x === "paket" || x === p.nama.toLowerCase())))
  ) {
    semua = [...semua, ...LANJUTAN[lalu].split(" ")];
    kata = semua.filter((x) => !LEWAT.has(x));
  }
  const t = semua.join(" ");
  const bahan = {
    t,
    p,
    dua,
    paket,
    tema,
    hargaBooth,
    hargaSuara,
    hargaGaleri,
    lihatHarga,
    lagu: katalog.lagu?.length,
    murah: Math.min(...paket.map((x) => x.tarif.harga)),
  };
  const lengkapi = (b) => bantuan.find((x) => x.id === b);
  const bacaPenuh = (b) =>
    b && {
      label: k("Baca lengkapnya", "Read more"),
      penuh: { judul: b.tanya, isi: isiLengkap(b) },
    };

  const bicaraTema =
    /\b(tema|desain|nuansa|gaya|konsep|suasana|warna|contoh\w*|preview|demo|sampel|sample|katalog)\b/.test(
      t,
    );
  const ketemu = cariTema(kata, t, katalog.tema);
  const siap = ketemu.isi.filter((x) => x.siap);
  const mauHarga = /\b(harga|berapa|biaya|tarif|price|cost|much|mulai)\b/.test(
    t,
  );
  const lihatSemua = {
    label: k("Lihat semua tema", "See all themes"),
    href: "/tema",
  };

  // Desain sendiri, atau yang temanya memang belum ada
  if (
    /\b(custom|kustom|request|desain sendiri|desain khusus|bawa desain|contoh desain)\b/.test(
      t,
    ) ||
    (bicaraTema && /\b(lain|tidak ada|sendiri)\b/.test(t) && !siap.length)
  )
    return {
      id: "desain-khusus",
      pose: "jelaskan",
      teks: k(
        "Kirim contoh gambarnya ke admin. Nanti dibilang bisa atau tidak, berapa lama, dan berapa biayanya sebelum kamu bayar.",
        "Send us a sample. We'll tell you if it's possible, how long, and how much before you pay.",
      ),
      chat: true,
    };

  // Tema menurut paket: "tema premium apa saja", "tema termurah"
  if (
    bicaraTema &&
    !ketemu.isi.length &&
    (p || /\b(murah|termurah|hemat)\b/.test(t)) &&
    !/\b(ganti|pindah|ubah)\b/.test(t)
  ) {
    const kelas =
      p ?? [...paket].sort((a, b) => a.tarif.harga - b.tarif.harga)[0];
    const isi = tema.filter((x) => x.tarif?.kelas.id === kelas.id);
    if (isi.length)
      return {
        id: "tema",
        pose: "aha",
        teks: k(
          `Paket ${kelas.nama} ${rupiah(kelas.tarif.harga)}, ada ${isi.length} tema: ${
            isi.length > 6
              ? `${isi
                  .slice(0, 5)
                  .map((x) => x.nama)
                  .join(", ")}, dan ${isi.length - 5} lagi`
              : dan(
                  isi.map((x) => x.nama),
                  k,
                )
          }.`,
          `${kelas.nama} is ${rupiah(kelas.tarif.harga)} with ${isi.length} themes, like ${dan(
            isi.slice(0, 4).map((x) => x.nama),
            k,
          )}.`,
        ),
        tema: isi.slice(0, 3),
        tombol: [
          {
            label: k(`Tema ${kelas.nama}`, `${kelas.nama} themes`),
            href: `/tema?kelas=${kelas.id}`,
          },
        ],
      };
  }

  const aturan = ATURAN.find(
    (a) => a.r.every((r) => r.test(t)) && !a.bukan?.test(t),
  );
  // "Harga tema adat" dan "tema bunga ada berapa" lebih cocok dijawab temanya
  const utamakanTema =
    ketemu.isi.length &&
    (!aturan ||
      ["murah", "pesan", "jumlah-tamu"].includes(aturan.id) ||
      (ketemu.tepat && bicaraTema));

  if (aturan && !utamakanTema) {
    const b = aturan.b && lengkapi(aturan.b);
    // Jawaban yang diubah admin di menu Bantuan selalu dipakai
    const teks =
      b?.jawab || !aturan.teks ? b && isiSingkat(b) : aturan.teks(k, bahan);
    if (teks)
      return {
        id: aturan.id,
        pose: aturan.pose ?? "jelaskan",
        teks,
        tombol: [bacaPenuh(b), ...(aturan.tombol?.(k, bahan) ?? [])]
          .filter(Boolean)
          .slice(0, 2),
        usul: aturan.usul && usul(aturan.usul),
        chat: aturan.chat,
      };
  }

  const kosong = t.match(BELUM_ADA)?.[0];
  if (ketemu.isi.length && (ketemu.tepat || !kosong)) {
    const nama = NAMA_KELOMPOK[ketemu.kelompok];
    const daerah =
      ketemu.tepat && !nama
        ? k(ketemu.isi[0].asal || "", "")
        : nama
          ? k(nama[0], nama[1])
          : "";
    if (!siap.length)
      return {
        id: "tema",
        pose: "jelaskan",
        teks: k(
          `Temanya sedang disiapkan: ${dan(
            ketemu.isi.slice(0, 3).map((x) => x.nama),
            k,
          )}. Belum bisa dipesan, tapi sampulnya sudah bisa dilihat.`,
          `Coming soon: ${dan(
            ketemu.isi.slice(0, 3).map((x) => x.nama),
            k,
          )}. You can already see the covers.`,
        ),
        tombol: [lihatSemua],
      };
    const n = siap.length;
    if (n === 1)
      return {
        id: "tema",
        pose: "aha",
        teks: k(
          `Ada! ${siap[0].nama}. ${ringkas(siap[0].cocok ?? "", 90)}${siap[0].tarif?.harga ? ` Harganya ${rupiah(siap[0].tarif.harga)}.` : ""}`,
          `Yes! ${siap[0].nama}${siap[0].tarif?.harga ? `, ${rupiah(siap[0].tarif.harga)}` : ""}. Tap to open it.`,
        ),
        tema: siap,
      };
    const awal = Math.min(...siap.map((x) => x.tarif?.harga ?? Infinity));
    const sebutHarga =
      mauHarga && Number.isFinite(awal)
        ? k(` Mulai ${rupiah(awal)}.`, ` From ${rupiah(awal)}.`)
        : "";
    return {
      id: "tema",
      pose: "aha",
      teks: k(
        `Ada ${n} tema${daerah ? ` ${daerah.toLowerCase().replace(/adat (\w)/, (_, h) => `adat ${h.toUpperCase()}`)}` : ""}: ${
          n > 6
            ? `${siap
                .slice(0, 5)
                .map((x) => x.nama)
                .join(", ")}, dan ${n - 5} lagi`
            : dan(
                siap.map((x) => x.nama),
                k,
              )
        }.${sebutHarga}`,
        `There are ${n}${daerah ? ` ${daerah}` : ""} themes: ${dan(
          siap.slice(0, 5).map((x) => x.nama),
          k,
        )}.${sebutHarga}`,
      ),
      tema: siap.slice(0, 3),
      tombol:
        n > 3
          ? [
              ketemu.kelompok === "bunga"
                ? {
                    label: k("Lihat semuanya", "See them all"),
                    href: "/tema?isi=bunga",
                  }
                : lihatSemua,
            ]
          : [],
    };
  }

  if (kosong)
    return {
      id: "desain-khusus",
      pose: "bingung",
      teks: k(
        `Tema ${/^(vintage|rustic|boho|galaksi|pantai|laut)$/.test(kosong) ? kosong : kosong[0].toUpperCase() + kosong.slice(1)} belum ada. Kalau kamu punya contoh desainnya, tanya admin dulu, siapa tahu bisa dibuatkan.`,
        `We don't have a ${kosong} theme yet. If you have a sample, ask our team.`,
      ),
      tombol: [lihatSemua],
      chat: true,
    };

  if (/\bpaket\b/.test(t) && !p && kata.length < 4) {
    const a = ATURAN.find((x) => x.id === "beda-paket");
    return {
      id: a.id,
      pose: "jelaskan",
      teks: a.teks(k, bahan),
      tombol: [lihatHarga],
    };
  }
  if (/\b(harga|biaya|tarif|price|cost|much|pricing|budget)\b/.test(t) || p) {
    if (p)
      return {
        id: "harga",
        pose: "aha",
        teks: isiPaket(p, k),
        tombol: [
          {
            label: k(`Tema ${p.nama}`, `${p.nama} themes`),
            href: `/tema?kelas=${p.id}`,
          },
          lihatHarga,
        ],
      };
    return {
      id: "harga",
      pose: "aha",
      teks: k(
        `Sekali bayar, ikut paketnya: ${paket.map((x) => `${x.nama} ${rupiah(x.tarif.harga)}`).join(", ")}.`,
        `Paid once, by package: ${paket.map((x) => `${x.nama} ${rupiah(x.tarif.harga)}`).join(", ")}.`,
      ),
      tombol: [lihatHarga],
    };
  }

  if (
    bicaraTema ||
    /\b(rekomendasi\w*|saran|bagus|cocok|recommend)\b/.test(t)
  ) {
    // Satu contoh dari tiap suasana, bukan klaim yang paling laku
    const contoh = ["elegan", "adat", "minimalis", "bunga", "lucu"]
      .map((g) => tema.find((x) => KELOMPOK[g](x)))
      .filter((x, i, a) => x && a.indexOf(x) === i);
    if (
      /\b(rekomendasi\w*|saran|bagus|terbaik|cocok|favorit|recommend|best)\b/.test(
        t,
      )
    )
      return {
        id: "daftar-tema",
        pose: "jelaskan",
        teks: k(
          "Tergantung suasananya. Fotomu bagus? Pilih yang fotonya besar. Suka tradisi? Ambil adat. Kamu suka yang mana?",
          "It depends on the mood. Great photos? Go for a big-photo theme. Love tradition? Pick one of those. Which do you like?",
        ),
        tema: contoh.slice(0, 3),
        usul: usul(["adat", "bunga", "minimalis", "lucu"]),
      };
    const nanti = katalog.tema.length - tema.length;
    const ragam = ["adat", "bunga", "minimalis", "alam", "komik", "lucu"]
      .filter((g) => tema.some(KELOMPOK[g]))
      .map((g) => k(...NAMA_KELOMPOK[g]));
    return {
      id: "daftar-tema",
      pose: "tunjuk",
      teks: k(
        `Ada ${tema.length} tema yang siap dipakai: ${dan(ragam, k)}.${nanti ? ` ${nanti} tema lagi segera hadir.` : ""} Suka yang mana?`,
        `${tema.length} themes are ready: ${dan(ragam, k)}.${nanti ? ` ${nanti} more are coming.` : ""} Which do you like?`,
      ),
      tema: contoh.slice(0, 3),
      tombol: [lihatSemua],
      usul: usul(["adat", "bunga", "minimalis", "lucu"]),
    };
  }

  const b = kata.length ? cariBantuan(kata, bantuan) : null;
  if (b)
    return {
      id: b.id,
      pose: "jelaskan",
      teks: isiSingkat(b),
      tombol: [bacaPenuh(b)],
    };
  return {
    id: "tidak-tahu",
    pose: "bingung",
    teks: k(
      "Oh, maaf. Oyen belum tahu jawaban dari pertanyaanmu. Mau coba pertanyaan lain?",
      "Oh, sorry. I don't know the answer to that yet. Want to try another question?",
    ),
    usul: usul(["tema", "harga", "masa", "pesan"]),
    chat: true,
  };
}
