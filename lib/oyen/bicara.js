// Oyen benar-benar berbicara, memakai mesin suara bawaan HP atau laptop
// pengunjung. Yang diutamakan jelas terdengar: nadanya cukup dinaikkan sedikit,
// karena mesin suara berubah seperti robot kalau dinaikkan jauh. Tulisannya
// mengikuti kata yang sedang diucapkan, bukan sebaliknya.
const mesin = () =>
  typeof window === "undefined" ? undefined : window.speechSynthesis;
const KUNCI = "reka-oyen-tempo";
const jepit = (n, a, b) => Math.min(b, Math.max(a, n));

// Yang paling mirip orang lebih dulu, walau yang dari internet mulai agak telat.
// nada dan laju: sejauh yang masih terdengar wajar untuk suara itu.
const URUT = [
  { pola: /gadis|natural|neural/i, nada: 1.15, laju: 1 },
  { pola: /premium|enhanced|ditingkatkan/i, nada: 1.22, laju: 1 },
  { pola: /google/i, nada: 1, laju: 1 },
  { pola: /damayanti|samantha/i, nada: 1.22, laju: 0.98 },
];
const BIASA = { nada: 1.18, laju: 0.97 };
const watak = (v) => URUT.find((u) => u.pola.test(v?.name ?? "")) ?? BIASA;

function pilihSuara(en) {
  const semua = mesin()?.getVoices() ?? [];
  const cocok = semua.filter((v) =>
    (en ? /^en([-_]|$)/i : /^(id|in)([-_]|$)/i).test(v.lang),
  );
  const nilai = (v) => {
    const n = URUT.indexOf(watak(v));
    return n < 0 ? URUT.length : n;
  };
  cocok.sort((a, b) => nilai(a) - nilai(b));
  return { suara: cocok[0], kosong: semua.length === 0 };
}

const LAFAL = {
  RekaBooth: "Reka But",
  RekaVoice: "Reka Vois",
  GaleryManten: "Galeri Manten",
  WhatsApp: "wotsap",
  WA: "wotsap",
  HP: "ha pe",
  Checkout: "Cek aut",
  checkout: "cek aut",
  Google: "Gugel",
  Drive: "Draif",
};

// Satu kata di layar dan cara mengucapkannya tidak selalu sama
export function lafal(kata, en) {
  const uang = kata.match(/^Rp([\d.]*\d)(.*)$/);
  if (uang) {
    const n = Number(uang[1].replaceAll(".", ""));
    if (en) return `${n} rupiah${uang[2]}`;
    return `${n >= 1000 && n % 1000 === 0 ? `${n / 1000} ribu` : n} rupiah${uang[2]}`;
  }
  const bersih = kata.replace(/[♥"“”]/g, "");
  return en
    ? bersih
    : bersih.replace(/^[A-Za-z]+/, (k) =>
        Object.hasOwn(LAFAL, k) ? LAFAL[k] : k,
      );
}

// Tiap kata beserta lamanya: jumlah suku kata ditambah jeda tanda bacanya
export function uraiKata(teks, en) {
  return [...teks.matchAll(/\S+/g)].map((m) => {
    const ucapan = lafal(m[0], en);
    const angka = ucapan.match(/\d+/)?.[0].length ?? 0;
    const suku = Math.max(
      1,
      (ucapan.match(/[aiueo]+/gi)?.length ?? 0) + angka * 2,
    );
    const jeda = /[.!?]$/.test(ucapan) ? 2.6 : /[,:;]$/.test(ucapan) ? 1.3 : 0;
    return { tulis: m[0], ucapan, suku, bobot: suku + 0.25 + jeda };
  });
}

// Ucapan yang terlalu panjang dihentikan sendiri oleh sebagian browser, jadi
// dibagi di akhir kalimat. Hasilnya pasangan kata awal dan akhir.
export function bagiUcapan(kata, batas = 170) {
  const bagian = [];
  let awal = 0;
  let huruf = 0;
  let titik = 0;
  kata.forEach((k, i) => {
    huruf += k.ucapan.length + 1;
    if (huruf > batas && titik > awal) {
      bagian.push([awal, titik]);
      huruf = kata
        .slice(titik, i + 1)
        .reduce((n, x) => n + x.ucapan.length + 1, 0);
      awal = titik;
    }
    if (/[.!?]$/.test(k.ucapan)) titik = i + 1;
  });
  if (awal < kata.length) bagian.push([awal, kata.length]);
  return bagian;
}

// Safari di iPhone baru mau bersuara kalau dimulai dari ketukan
export function panasiSuara() {
  const m = mesin();
  if (!m || m.speaking) return;
  const u = new SpeechSynthesisUtterance("a");
  u.volume = 0;
  m.speak(u);
}

export function buatBicara(en) {
  const m = mesin();
  let bisu = false;
  // "tolak": browser belum memberi izin, boleh dicoba lagi setelah diketuk.
  // "mati": suaranya tidak pernah datang, jadi tidak dicoba lagi.
  let halangan = "";
  // Dipegang supaya tidak dibuang browser sebelum selesai diucapkan
  let kini = null;
  let berhenti = 0;
  // Lama satu suku kata dalam milidetik, dipelajari dari ucapan sebelumnya
  let tempo = 175;
  try {
    tempo = jepit(Number(localStorage.getItem(KUNCI)) || tempo, 90, 330);
  } catch {}
  m?.getVoices();

  const henti = () => {
    if (!kini) return;
    if (!kini.habis) {
      kini.habis = true;
      berhenti = performance.now();
      m?.cancel();
    }
    kini = null;
  };

  // Mengucapkan sederet kata dari uraiKata() dalam satu tarikan napas
  const ucap = (kata, { nada = 0, laju = 0 } = {}) => {
    if (!m || bisu || halangan) return null;
    const { suara, kosong } = pilihSuara(en);
    // Daftar suara di sebagian HP Android kosong, padahal suaranya ada
    if (!suara && !kosong) return null;
    henti();
    const isi = kata.map((k) => k.ucapan).join(" ");
    const mulaiHuruf = [];
    kata.reduce((n, k) => (mulaiHuruf.push(n), n + k.ucapan.length + 1), 0);
    const mulaiBobot = [];
    const total = kata.reduce((n, k) => (mulaiBobot.push(n), n + k.bobot), 0);
    const u = new SpeechSynthesisUtterance(isi);
    if (suara) u.voice = suara;
    u.lang = suara?.lang ?? (en ? "en-US" : "id-ID");
    const w = watak(suara);
    u.pitch = Math.min(1.35, w.nada + nada);
    u.rate = w.laju + laju;
    const h = { mulai: 0, habis: false, gagal: false, u };
    let ke = 0;
    let sejak = 0;
    let adaBatas = false;
    const maju = (i) => {
      if (i <= ke) return;
      ke = i;
      sejak = performance.now();
    };
    u.onstart = () => {
      // Sudah dibatalkan, tapi mesinnya terlanjur mulai
      if (h.habis) return m.cancel();
      h.mulai = sejak = performance.now();
    };
    u.onboundary = (e) => {
      if (h.habis || (e.name && e.name !== "word")) return;
      if (!h.mulai) h.mulai = performance.now();
      if (e.charIndex > 0) adaBatas = true;
      let i = mulaiHuruf.findLastIndex((n) => n <= e.charIndex);
      if (i < 0) i = 0;
      maju(i);
    };
    u.onend = () => {
      if (h.mulai && !h.habis && kata.length > 3) {
        const lama = performance.now() - h.mulai;
        const akhir = kata.at(-1);
        const nyata = lama / (total - akhir.bobot + akhir.suku);
        tempo = jepit(tempo * 0.35 + nyata * 0.65, 90, 330);
        try {
          localStorage.setItem(KUNCI, String(Math.round(tempo)));
        } catch {}
      }
      h.habis = true;
    };
    u.onerror = (e) => {
      if (!h.habis && !h.mulai) {
        h.gagal = true;
        halangan = e.error === "not-allowed" ? "tolak" : "mati";
      }
      h.habis = true;
    };
    // Kata yang sedang diucapkan. Browser yang memberi kabar tiap kata diikuti
    // persis, yang tidak memberi kabar dihitung dari tempo suaranya.
    h.kata = () => {
      if (!h.mulai) return -1;
      const t = performance.now();
      if (!adaBatas) {
        const lewat = (t - h.mulai) / tempo;
        maju(mulaiBobot.findLastIndex((n) => n <= lewat));
      } else if (t - sejak > 900 + kata[ke].bobot * tempo * 1.6)
        maju(Math.min(ke + 1, kata.length - 1));
      return ke;
    };
    // Huruf hidup yang sedang dibunyikan, untuk bentuk mulut
    h.bunyi = () => {
      const { ucapan } = kata[ke];
      const hidup = ucapan.toLowerCase().match(/[aiueo]/g) ?? ["a"];
      const n = (performance.now() - sejak) / tempo;
      const i = Math.floor(n);
      if (i >= hidup.length) return "";
      return n - i > 0.72 ? "-" : hidup[i];
    };
    // Kadang browser tidak memberi kabar selesai
    h.macet = () =>
      h.mulai > 0 && performance.now() - h.mulai > total * tempo * 2.5 + 3000;
    h.menyerah = () => {
      halangan = "mati";
      h.gagal = true;
      henti();
    };
    kini = h;
    m.speak(u);
    return h;
  };
  const sibuk = () => Boolean(kini && !kini.habis);

  // Daftar suara di Chrome datang belakangan. Ditunggu sebentar, supaya kalimat
  // pertama tidak dibacakan suara bahasa lain.
  const siap = !m
    ? Promise.resolve()
    : new Promise((selesai) => {
        if (m.getVoices().length) return selesai();
        const jam = setTimeout(selesai, 1500);
        m.addEventListener?.(
          "voiceschanged",
          () => {
            clearTimeout(jam);
            selesai();
          },
          { once: true },
        );
      });

  return {
    ucap,
    henti,
    sibuk,
    siap,
    // Suaranya diambil dari internet, jadi baru terdengar beberapa saat lagi
    telat: () =>
      Boolean(m) &&
      !bisu &&
      !halangan &&
      pilihSuara(en).suara?.localService === false,
    // Mesin suara perlu jeda sejenak setelah dihentikan
    tenang: () => Math.max(0, 160 - (performance.now() - berhenti)),
    // Teriakan pendek, hanya kalau Oyen sedang tidak bicara
    seru(teks) {
      if (sibuk()) return false;
      return Boolean(ucap(uraiKata(teks, en), { nada: 0.1, laju: 0.05 }));
    },
    bisu(ya) {
      bisu = ya;
      if (ya) henti();
    },
    // Diketuk: suara yang tadi ditolak browser boleh dicoba lagi
    izin() {
      if (halangan !== "tolak") return;
      halangan = "";
      panasiSuara();
    },
  };
}
