import { uraiJawaban } from "../bantuan";
import { BERBUNGA } from "../kelompok";
import { rupiah } from "../paket";

// Oyen menjawab dari data website sendiri: tema, paket, harga, dan halaman
// Bantuan. Tidak ada yang dikirim ke luar, dan kalau tidak tahu dia bilang tidak
// tahu.
const LEWAT = new Set(
  "yang dan di ke dari untuk apa itu ini ada gak ga nggak tidak bisa kah aku saya kamu mau cari mencari carikan tolong dong sih ya kak min oyen gimana bagaimana cara kalau kalo dengan pakai buat punya boleh tahu tau berapa the a an is are to of for in on i you do does can how what with my me have any want find show please".split(
    " ",
  ),
);
// Kata yang maksudnya sama disamakan dulu
const SAMA = {
  floral: "bunga",
  bungabunga: "bunga",
  flower: "bunga",
  flowers: "bunga",
  kembang: "bunga",
  melati: "bunga",
  mawar: "bunga",
  anggrek: "bunga",
  javanese: "jawa",
  solo: "jawa",
  jogja: "jawa",
  yogyakarta: "jawa",
  wayang: "jawa",
  sundanese: "sunda",
  bandung: "sunda",
  balinese: "bali",
  acehnese: "aceh",
  tradisional: "adat",
  traditional: "adat",
  daerah: "adat",
  kartun: "komik",
  anime: "komik",
  manga: "komik",
  comic: "komik",
  cartoon: "komik",
  simpel: "minimalis",
  simple: "minimalis",
  sederhana: "minimalis",
  polos: "minimalis",
  kalem: "minimalis",
  minimalist: "minimalis",
  elegant: "elegan",
  mewah: "elegan",
  outdoor: "kebun",
  garden: "kebun",
  taman: "kebun",
  alam: "nature",
  hutan: "nature",
  lucu: "zaman",
  unik: "zaman",
  gaul: "zaman",
  kekinian: "zaman",
  playful: "zaman",
  funny: "zaman",
  gelap: "temaram",
  dark: "temaram",
  biaya: "harga",
  tarif: "harga",
  mahal: "harga",
  murah: "harga",
  price: "harga",
  cost: "harga",
  much: "harga",
  cheap: "harga",
  pembayaran: "bayar",
  transfer: "bayar",
  qris: "bayar",
  payment: "bayar",
  pay: "bayar",
  photobooth: "rekabooth",
  booth: "rekabooth",
  suara: "rekavoice",
  voice: "rekavoice",
  rekam: "rekavoice",
  wa: "whatsapp",
  sebar: "whatsapp",
  blast: "whatsapp",
  share: "whatsapp",
  musik: "lagu",
  music: "lagu",
  song: "lagu",
  ubah: "revisi",
  ganti: "revisi",
  edit: "revisi",
  change: "revisi",
  revision: "revisi",
  revisions: "revisi",
  pesan: "pesan",
  order: "pesan",
  beli: "pesan",
  photos: "foto",
  photo: "foto",
  gambar: "foto",
  themes: "tema",
  theme: "tema",
  template: "tema",
};
const urai = (teks) =>
  teks
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    // "musiknya" dan "fotoku" dibaca musik dan foto
    .map((k) => (k.length > 5 ? k.replace(/(nya|ku|mu)$/, "") : k))
    .map((k) => SAMA[k] ?? k);
// Awalan yang sama dihitung cocok, misalnya "bayar" dan "bayarnya"
const cocok = (a, b) =>
  a === b ||
  (Math.min(a.length, b.length) > 3 &&
    Math.abs(a.length - b.length) < 4 &&
    (b.startsWith(a) || a.startsWith(b)));
const ada = (kata, ...cari) => cari.some((c) => kata.some((k) => cocok(c, k)));

const kelompok = {
  adat: (t) => t.kategori === "Adat",
  bunga: (t) => BERBUNGA.includes(t.id),
  komik: (t) => ["Anime", "Kartun"].includes(t.kategori),
  minimalis: (t) => t.kategori === "Minimalis",
  zaman: (t) => t.kategori === "Zaman now",
  nature: (t) => t.kategori === "Nature",
  islami: (t) => t.kategori === "Islami",
  elegan: (t) => t.kategori === "Elegan" || t.tarif?.kelas.id === "luxury",
};

function cariTema(kata, tema) {
  const nilai = tema
    .filter((t) => t.siap)
    .map((t) => {
      const nama = urai(t.nama);
      const asal = urai(t.asal ?? "");
      const isi = urai(`${t.cocok ?? ""} ${t.cerita ?? ""}`);
      const n = kata.reduce(
        (jumlah, k) =>
          jumlah +
          (nama.some((x) => cocok(k, x)) ? 6 : 0) +
          (k !== "adat" && asal.some((x) => cocok(k, x)) ? 6 : 0) +
          (kelompok[k]?.(t) ? 5 : 0) +
          (isi.some((x) => cocok(k, x)) ? 1 : 0),
        0,
      );
      return { t, n };
    })
    .filter((x) => x.n >= 5)
    .sort((a, b) => b.n - a.n);
  return nilai.map((x) => x.t);
}

// Kalimat pertama yang muat, supaya gelembungnya tidak penuh
function ringkas(teks, maks = 190) {
  const kalimat = teks.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [teks];
  let hasil = "";
  for (const k of kalimat) {
    if (hasil && (hasil + k).length > maks) break;
    hasil += k;
  }
  return hasil.trim();
}
const isiTanya = (t) => {
  if (t.jawab) {
    const [b] = uraiJawaban(t.jawab);
    return Array.isArray(b) ? b.slice(0, 2).join(" ") : b;
  }
  return t.teks?.[0] ?? t.langkah?.slice(0, 2).join(" ") ?? "";
};

function cariBantuan(kata, bantuan) {
  let terbaik = null;
  for (const t of bantuan) {
    const judul = urai(t.tanya);
    const isi = urai(
      [t.jawab, t.teks, t.langkah, t.status].flat(2).filter(Boolean).join(" "),
    );
    let n = 0;
    for (const k of kata) {
      if (judul.some((x) => cocok(k, x))) n += 3;
      else if (isi.some((x) => cocok(k, x))) n += 1;
    }
    n /= Math.sqrt(kata.length);
    if (n > (terbaik?.n ?? 0)) terbaik = { t, n };
  }
  return terbaik && terbaik.n >= 1.35 ? terbaik.t : null;
}

// Hasilnya: teks yang diucapkan, pose, tema yang ditampilkan, dan tombolnya
export function jawab(tanya, { katalog, bantuan, kata: k }) {
  const semua = urai(tanya);
  const kata = semua.filter((x) => !LEWAT.has(x));
  const { paket, tema, hargaBooth, hargaSuara } = katalog;
  const lihatHarga = {
    label: k("Lihat harga", "See pricing"),
    langkah: "harga",
  };

  if (!semua.length || (!kata.length && !/siapa|who/.test(tanya.toLowerCase())))
    return {
      pose: "dengar",
      teks: k(
        "Tulis satu kata saja boleh, misalnya bunga, harga, atau bayar.",
        "One word is enough, like flowers, price, or payment.",
      ),
    };
  if (
    /^(halo|hai|hi|hello|hey|p|pagi|siang|sore|malam)\b/i.test(tanya.trim()) &&
    kata.length < 3
  )
    return {
      pose: "lambai",
      teks: k(
        "Hai juga! Mau cari tema, tanya harga, atau cara pesan?",
        "Hi there! Themes, prices, or how to order?",
      ),
    };
  if (/makasih|terima ?kasih|thank/i.test(tanya))
    return {
      pose: "manja",
      teks: k(
        "Sama-sama! Oyen senang bisa bantu.",
        "You're welcome! Happy to help.",
      ),
    };
  if (/siapa kamu|kamu siapa|namamu|who are you|your name/i.test(tanya))
    return {
      pose: "sorak",
      teks: k(
        "Aku Oyen, kucing pemandu di Reka. Hobiku tidur, makan, dan melihat orang menikah.",
        "I'm Oyen, Reka's guide cat. I like naps, snacks, and weddings.",
      ),
    };
  if (
    /(oyen|kucing|kamu|cat|you).*(lucu|imut|gemas|gemes|cute|sayang)|^(lucu|imut|gemas|gemes|gemoy|love you)\W*$/i.test(
      tanya,
    ) &&
    !ada(kata, "tema") &&
    kata.length < 4
  )
    return {
      pose: "manja",
      teks: k("Aduh, Oyen jadi malu!", "Aww, you're making me blush!"),
    };

  const paketnya = paket.find((x) => ada(kata, x.nama.toLowerCase()));
  if (ada(kata, "harga") || paketnya) {
    if (ada(kata, "rekabooth"))
      return {
        pose: "aha",
        teks: k(
          `RekaBooth ${rupiah(hargaBooth)} per template, sekali bayar. Pilih templatenya, ganti namanya.`,
          `RekaBooth is ${rupiah(hargaBooth)} per template, paid once. Pick one and add your names.`,
        ),
        tombol: [{ label: "RekaBooth", langkah: "booth" }],
      };
    if (ada(kata, "rekavoice"))
      return {
        pose: "aha",
        teks: k(
          `RekaVoice ${rupiah(hargaSuara)} untuk satu undangan. Tamu bisa titip ucapan suara.`,
          `RekaVoice is ${rupiah(hargaSuara)} per invitation. Guests can leave voice messages.`,
        ),
      };
    const p = paketnya;
    if (p)
      return {
        pose: "aha",
        teks: k(
          `Paket ${p.nama} ${rupiah(p.tarif.harga)}. Isinya ${p.batas_foto} foto, ${p.batas_tamu ? `${p.batas_tamu} tamu` : "tamu tanpa batas"}, dan ${p.revisi} kali revisi admin.`,
          `${p.nama} is ${rupiah(p.tarif.harga)}, with ${p.batas_foto} photos, ${p.batas_tamu ? `${p.batas_tamu} guests` : "unlimited guests"}, and ${p.revisi} revisions.`,
        ),
        tombol: [
          {
            label: k(`Tema ${p.nama}`, `${p.nama} themes`),
            href: `/tema?kelas=${p.id}`,
          },
          lihatHarga,
        ],
      };
    return {
      pose: "aha",
      teks: k(
        `Mulai ${rupiah(Math.min(...paket.map((x) => x.tarif.harga)))}, sekali bayar. ${paket.map((x) => `${x.nama} ${rupiah(x.tarif.harga)}`).join(", ")}.`,
        `From ${rupiah(Math.min(...paket.map((x) => x.tarif.harga)))}, paid once. ${paket.map((x) => `${x.nama} ${rupiah(x.tarif.harga)}`).join(", ")}.`,
      ),
      tombol: [lihatHarga],
    };
  }

  if (kata.length < 2 && ada(kata, "rekabooth", "rekavoice"))
    return {
      pose: "jelaskan",
      teks: ada(kata, "rekabooth")
        ? k(
            "RekaBooth itu photobooth di HP tamu. Fotonya masuk ke Google Drive kamu.",
            "RekaBooth is a photobooth on your guests' phones. Photos land in your Google Drive.",
          )
        : k(
            "RekaVoice itu titipan suara dari tamu. Rekamannya masuk ke Google Drive kamu.",
            "RekaVoice lets guests leave voice messages, saved to your Google Drive.",
          ),
      tombol: [{ label: "RekaBooth", langkah: "booth" }],
    };
  const temaKetemu = cariTema(
    kata.filter((x) => x !== "tema"),
    tema,
  );
  if (temaKetemu.length && !ada(kata, "bayar", "whatsapp", "revisi")) {
    const n = temaKetemu.length;
    return {
      pose: "aha",
      teks:
        n === 1
          ? k(
              `Ketemu! ${temaKetemu[0].nama}. ${ringkas(temaKetemu[0].cocok ?? "", 90)}`,
              `Found it! ${temaKetemu[0].nama}. Tap to open it.`,
            )
          : k(
              `Oyen ketemu ${n} tema yang cocok. Suka yang mana?`,
              `I found ${n} themes. Which one do you like?`,
            ),
      tema: temaKetemu.slice(0, 3),
      tombol:
        n > 3
          ? [
              ada(kata, "bunga")
                ? {
                    label: k("Lihat semuanya", "See them all"),
                    href: "/tema?isi=bunga",
                  }
                : {
                    label: k("Lihat semua tema", "See all themes"),
                    href: "/tema",
                  },
            ]
          : [],
    };
  }
  if (ada(kata, "revisi") && kata.length < 4)
    return {
      pose: "jelaskan",
      teks: k(
        `Isi sendiri? Bebas diubah sebelum tayang. Kalau lewat admin, revisinya ${paket.map((p) => `${p.nama} ${p.revisi} kali`).join(", ")}.`,
        `Doing it yourself? Change it freely before it goes live. Our team revises too: ${paket.map((p) => `${p.nama} ${p.revisi} times`).join(", ")}.`,
      ),
      tombol: [lihatHarga],
    };
  if (ada(kata, "foto") && kata.length < 3)
    return {
      pose: "jelaskan",
      teks: k(
        `Galerinya ${paket.map((p) => `${p.nama} ${p.batas_foto} foto`).join(", ")}.`,
        `Gallery size: ${paket.map((p) => `${p.nama} ${p.batas_foto} photos`).join(", ")}.`,
      ),
      tombol: [lihatHarga],
    };
  if (ada(kata, "pesan") && kata.length < 3)
    return {
      pose: "jelaskan",
      teks: k(
        "Pilih tema, isi datanya, checkout, bayar, lalu tayangkan. Langkah lengkapnya ada di Cara pesan.",
        "Pick a theme, fill it in, check out, pay, then publish it. See every step here.",
      ),
      tombol: [{ label: k("Cara pesan", "How it works"), href: "/cara-pesan" }],
    };

  if (kata.length < 2 && ada(kata, "tema"))
    return {
      pose: "tunjuk",
      teks: k(
        "Temanya banyak! Coba sebut suasananya: adat, bunga, minimalis, atau yang lucu.",
        "So many themes! Try a mood: traditional, flowers, minimalist, or playful.",
      ),
      tombol: [
        { label: k("Lihat semua tema", "See all themes"), href: "/tema" },
      ],
    };
  const t = cariBantuan(kata, bantuan);
  if (t)
    return {
      pose: "jelaskan",
      teks: ringkas(isiTanya(t)),
      tombol: [
        { label: k("Baca lengkapnya", "Read more"), href: `/bantuan#${t.id}` },
      ],
    };
  return {
    pose: "bingung",
    teks: k(
      "Hmm, yang itu Oyen belum tahu. Tanya admin saja, ya. Mereka lebih pintar!",
      "Hmm, I don't know that one yet. Ask our team, they're smarter than me!",
    ),
    chat: true,
  };
}
