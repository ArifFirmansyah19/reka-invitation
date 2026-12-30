// Oyen benar-benar berbicara, memakai mesin suara bawaan HP atau laptop
// pengunjung. Nadanya ditinggikan supaya terdengar seperti boneka anak yang
// riang. Kalau perangkatnya tidak punya suara Indonesia, start() memberi null
// atau habis lebih cepat, lalu Tutor memakai ocehan kucing dari suara.js.
const mesin = () =>
  typeof window === "undefined" ? undefined : window.speechSynthesis;

// Yang terdengar paling hidup lebih dulu
const URUT = [/gadis|natural/i, /damayanti/i, /google/i];

function pilihSuara(en) {
  const semua = mesin()?.getVoices() ?? [];
  const cocok = semua.filter((v) =>
    (en ? /^en([-_]|$)/i : /^(id|in)([-_]|$)/i).test(v.lang),
  );
  const nilai = (v) => {
    const n = URUT.findIndex((p) => p.test(v.name));
    return n < 0 ? URUT.length : n;
  };
  cocok.sort((a, b) => nilai(a) - nilai(b));
  return { suara: cocok[0], kosong: semua.length === 0 };
}

// Tulisan di layar dan cara mengucapkannya tidak selalu sama
export function lafal(teks, en) {
  let t = teks.replace(/Rp\s?([\d.]+)/g, (_, angka) => {
    const n = Number(angka.replace(/\.+$/, "").replaceAll(".", ""));
    const titik = angka.endsWith(".") ? "." : "";
    if (en) return `${n} rupiah${titik}`;
    return `${n >= 1000 && n % 1000 === 0 ? `${n / 1000} ribu` : n} rupiah${titik}`;
  });
  if (!en)
    t = t
      .replace(/RekaBooth/g, "Reka But")
      .replace(/RekaVoice/g, "Reka Vois")
      .replace(/WhatsApp|\bWA\b/g, "wotsap")
      .replace(/\bHP\b/g, "ha pe")
      .replace(/checkout/gi, "cek aut")
      .replace(/Google Drive/g, "Gugel Draif");
  return t.replace(/[♥"“”]/g, "");
}

// Dipotong per kalimat supaya nadanya bisa naik turun
export function perKalimat(teks) {
  const hasil = [];
  let awal = 0;
  for (const m of teks.matchAll(/[.!?]+(?=\s|$)/g)) {
    const akhir = m.index + m[0].length;
    hasil.push([awal, akhir]);
    awal = akhir;
  }
  if (teks.slice(awal).trim()) hasil.push([awal, teks.length]);
  return hasil;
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
  let gagal = 0;
  // Dipegang supaya tidak dibuang browser sebelum selesai diucapkan
  let kini = null;
  // Lama tiap huruf dalam milidetik, dikoreksi dari kalimat yang sudah lewat
  let tempo = 66;
  m?.getVoices();

  const henti = () => {
    if (kini) kini.habis = true;
    kini = null;
    m?.cancel();
  };

  // Mengucapkan satu kalimat. Hasilnya dibaca tiap saat: mulai, habis, gagal,
  // dan posisi() dari 0 sampai 1.
  const ucap = (kalimat, { nada = 0, laju = 0 } = {}) => {
    if (!m || bisu || gagal > 2) return null;
    const { suara, kosong } = pilihSuara(en);
    // Daftar suara di sebagian HP Android kosong, padahal suaranya ada
    if (!suara && !kosong) return null;
    const isi = lafal(kalimat.trim(), en);
    if (!/[\p{L}\d]/u.test(isi)) return null;
    const u = new SpeechSynthesisUtterance(isi);
    if (suara) u.voice = suara;
    u.lang = suara?.lang ?? (en ? "en-US" : "id-ID");
    const tanya = /\?$/.test(isi);
    const seru = /!$/.test(isi);
    u.pitch = Math.min(2, 1.7 + (tanya ? 0.15 : seru ? 0.22 : 0) + nada);
    u.rate = 1.08 + (seru ? 0.07 : 0) + laju;
    const h = { u, mulai: 0, habis: false, gagal: false };
    let acuan = 0;
    let bagian = 0;
    let puncak = 0;
    u.onstart = () => {
      h.mulai = acuan = performance.now();
      gagal = 0;
    };
    u.onboundary = (e) => {
      acuan = performance.now();
      bagian = Math.min(1, e.charIndex / isi.length);
    };
    u.onend = () => {
      if (h.mulai && !h.habis)
        tempo =
          tempo * 0.5 +
          0.5 *
            Math.min(
              140,
              Math.max(35, (performance.now() - h.mulai) / isi.length),
            );
      h.habis = true;
    };
    u.onerror = (e) => {
      if (!h.mulai && e.error !== "canceled" && e.error !== "interrupted") {
        gagal++;
        h.gagal = true;
      }
      h.habis = true;
    };
    h.posisi = () => {
      if (!h.mulai) return 0;
      const lewat = (performance.now() - acuan) / (tempo * isi.length);
      puncak = Math.max(puncak, Math.min(0.98, bagian + lewat));
      return puncak;
    };
    // Kadang browser tidak memberi kabar selesai
    h.macet = () =>
      h.mulai > 0 &&
      performance.now() - h.mulai > tempo * isi.length * 3 + 2500;
    h.menyerah = () => {
      gagal++;
      h.gagal = true;
      if (kini === h) henti();
    };
    kini = h;
    m.speak(u);
    return h;
  };

  return {
    ucap,
    henti,
    // Teriakan pendek, hanya kalau Oyen sedang tidak bicara
    seru(teks) {
      if (kini && !kini.habis) return false;
      return Boolean(ucap(teks, { nada: 0.3, laju: 0.12 }));
    },
    bisu(ya) {
      bisu = ya;
      if (ya) henti();
    },
    sunyi: () => bisu,
    // Diketuk: suara yang tadi ditolak browser boleh dicoba lagi
    izin() {
      if (gagal) {
        gagal = 0;
        panasiSuara();
      }
    },
  };
}
