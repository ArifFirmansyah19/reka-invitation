// Sikap Oyen. Tiap pose menghitung sikapnya dari waktu (detik) sejak pose itu
// dimulai, lalu karakter.js menghaluskannya dengan pegas. Yang tidak disebut
// memakai DASAR. kanan dan kiri dilihat dari sisi layar.
const TAU = Math.PI * 2;
const { sin, cos, max, min, exp, abs } = Math;

// panjang lebih dari 1 membuat tangannya terulur melewati kepala yang besar
const arah = (x, y, z = 0.15, panjang = 1) => {
  const l = Math.hypot(x, y, z) / panjang;
  return [x / l, y / l, z / l];
};

export const DASAR = {
  hadap: [0, 0, 0],
  kepala: [0, 0, 0],
  kanan: arah(0.5, -0.8, 0.25),
  kiri: arah(-0.5, -0.8, 0.25),
  kaki: [0, 0, 0, 0],
  muka: [0, 0, 0, 0], // kedip, senang, mulut, telinga
  rasa: [0, 0, 0, 0], // alis, kaget, jatuh hati, geli
  gepeng: 1,
  ekor: 0,
  bendera: 0,
  gaya: [0, 0, 0], // topi pantai, kacamata, kacamatanya naik
  lebar: 1,
};
const napas = (t) => 1 + sin(t * 2.4) * 0.014;
// Naik turun yang berhenti sebentar di ujungnya, supaya geraknya tidak kaku
const luwes = (t) => {
  const s = sin(t);
  return s * (1.5 - 0.5 * s * s);
};
const kayuh = (f, a = 0.17, b = 0.1) => [
  sin(f) * a,
  max(0, cos(f)) * b,
  -sin(f) * a,
  max(0, -cos(f)) * b,
];

export const POSE = {
  diam: (t) => ({
    gepeng: napas(t),
    kepala: [luwes(t * 0.7) * 0.1, 0, luwes(t * 0.9) * 0.06],
    ekor: luwes(t * 1.8),
  }),
  jatuh: (t) => ({
    hadap: [0, 0, sin(t * 9) * 0.16],
    kanan: arah(0.95, 0.6 + sin(t * 26) * 0.3, 0.1, 1.55),
    kiri: arah(-0.95, 0.6 + cos(t * 26) * 0.3, 0.1, 1.55),
    kaki: [sin(t * 20) * 0.12, 0.05, cos(t * 20) * 0.12, 0.05],
    muka: [0, 0, 1, -0.25],
    rasa: [-0.8, 0.9, 0, 0],
    gepeng: 1.12,
    ekor: sin(t * 14),
  }),
  mendarat: (t) => {
    const g = exp(-t * 5) * cos(t * 17);
    return {
      gepeng: 1 - g * 0.36,
      muka: [0, 0, 0, 0.3 * exp(-t * 4)],
      rasa: [0, 0, 0, t < 0.45 ? 1 : 0],
      kanan: arah(0.85, -0.2 + g * 0.5),
      kiri: arah(-0.85, -0.2 + g * 0.5),
      kepala: [sin(t * 14) * 0.24 * exp(-t * 2), 0, 0],
    };
  },
  lambai: (t) => ({
    gepeng: napas(t),
    kepala: [0, 0, 0.13 + luwes(t * 3) * 0.05],
    kanan: arah(1 + sin(t * 9) * 0.3, 0.62, 0.3, 1.75),
    muka: [0, 1, 0, 0],
    ekor: luwes(t * 4),
  }),
  // Menerangkan dengan dua tangan
  jelaskan: (t, ke) => {
    const a = luwes(t * 2.3);
    const b = luwes(t * 2.3 + 1.9);
    return {
      gepeng: napas(t),
      hadap: [ke * 0.16, 0, a * 0.03],
      kepala: [ke * 0.08 + b * 0.09, -0.04, a * 0.1],
      kanan: arah(0.95, 0.02 + a * 0.36, 0.55, 1.3),
      kiri: arah(-0.95, 0.02 + b * 0.36, 0.55, 1.3),
      rasa: [-0.12 + a * 0.2, 0, 0, 0],
      ekor: luwes(t * 2.4),
    };
  },
  // Memegang bendera kecil dan menunjuk ke arah bagian yang dijelaskan
  tunjuk: (t, ke) => {
    const a = arah(ke, 0.42 + luwes(t * 3.4) * 0.12, 0.3, 1.75);
    return {
      gepeng: napas(t),
      hadap: [ke * 0.24, 0, 0],
      kepala: [ke * 0.12, -0.16, -ke * 0.08 + luwes(t * 1.7) * 0.05],
      kanan: ke > 0 ? a : DASAR.kanan,
      kiri: ke > 0 ? arah(-0.78, -0.05, 0.5, 1.25) : a,
      bendera: ke > 0 ? 1 : 0,
      ekor: luwes(t * 2.6),
    };
  },
  bendera: (t) => ({
    gepeng: napas(t),
    kepala: [luwes(t * 1.2) * 0.1, 0, luwes(t * 1.7) * 0.07],
    kiri: arah(-0.66 + luwes(t * 3) * 0.1, 0.1, 0.55, 1.2),
    kanan: arah(0.8, -0.35 + luwes(t * 2.2) * 0.3, 0.5, 1.15),
    bendera: 1,
    ekor: luwes(t * 2.6),
  }),
  jalan: (t, ke) => {
    const f = t * 10.5;
    return {
      hadap: [ke * 1.05, 0, sin(f) * 0.06],
      kepala: [-ke * 0.3, sin(f * 2) * 0.03, sin(f) * 0.06],
      kaki: kayuh(f),
      kanan: arah(0.4, -0.75, sin(f) * 0.75),
      kiri: arah(-0.4, -0.75, -sin(f) * 0.75),
      gepeng: 1 + sin(f * 2) * 0.03,
      ekor: sin(f * 0.5),
    };
  },
  // Kabur sambil panik, tangannya ke atas
  lari: (t, ke) => {
    const f = t * 24;
    return {
      hadap: [ke * 0.82, 0.14, sin(f) * 0.09],
      kepala: [-ke * 0.5, -0.1, sin(f) * 0.08],
      kaki: kayuh(f, 0.3, 0.2),
      kanan: arah(0.8, 0.75 + sin(f * 1.3) * 0.3, 0.2, 1.75),
      kiri: arah(-0.8, 0.75 + cos(f * 1.3) * 0.3, 0.2, 1.75),
      muka: [0, 0, 1, -0.2],
      rasa: [-1, 1, 0, 0],
      gepeng: 1 + sin(f * 2) * 0.06,
      ekor: sin(f),
    };
  },
  // Melompat-lompat menangkap kupu-kupu
  kejar: (t, ke) => {
    const f = t * 9;
    return {
      hadap: [ke * 0.6, -0.1, sin(f) * 0.06],
      kepala: [0, -0.24, luwes(t * 5) * 0.08],
      kaki: kayuh(f, 0.2, 0.14),
      kanan: arah(0.98, 0.7 + sin(f * 2) * 0.25, 0.25, 1.8),
      kiri: arah(-0.98, 0.7 + cos(f * 2) * 0.25, 0.25, 1.8),
      muka: [0, 0, 0.7, 0],
      rasa: [-0.2, 0, 1, 0],
      gepeng: 1 + sin(f * 2) * 0.07,
      ekor: luwes(t * 7),
    };
  },
  ketik: (t) => ({
    gepeng: 1 + sin(t * 22) * 0.008,
    kepala: [luwes(t * 3) * 0.07, 0.16, 0],
    kanan: arah(0.12, -0.12 + sin(t * 22) * 0.32, 0.95),
    kiri: arah(-0.12, -0.12 + cos(t * 22) * 0.32, 0.95),
    rasa: [0.35, 0, 0, 0],
    ekor: luwes(t * 5),
  }),
  sorak: (t) => ({
    gepeng: 1 + sin(t * 12) * 0.06,
    kepala: [0, -0.06, luwes(t * 6) * 0.09],
    kanan: arah(0.95, 0.72 + sin(t * 12) * 0.16, 0.2, 1.8),
    kiri: arah(-0.95, 0.72 + sin(t * 12) * 0.16, 0.2, 1.8),
    muka: [0, 1, 0.8, 0],
    ekor: luwes(t * 8),
  }),
  dengar: (t) => ({
    gepeng: napas(t),
    kepala: [0, 0, 0.2 + luwes(t * 1.3) * 0.05],
    kanan: arah(0.98, 0.42, 0.25, 1.5),
    muka: [0, 0, 0, 0.16],
    rasa: [-0.3, 0.2, 0, 0],
    ekor: luwes(t * 2.2),
  }),
  // Tangan di dagu, melirik ke atas
  pikir: (t) => ({
    gepeng: napas(t),
    kepala: [luwes(t * 1.6) * 0.24, -0.2, 0.12],
    kanan: arah(-0.3, 0.34 + sin(t * 7) * 0.05, 0.95, 1.1),
    kiri: arah(-0.05, -0.18, 0.95),
    muka: [0, 0, 0, 0.1],
    rasa: [0.45 + luwes(t * 2) * 0.3, 0, 0, 0],
    ekor: luwes(t * 3.2),
  }),
  aha: (t) => ({
    gepeng: 1.03 + exp(-t * 5) * sin(t * 18) * 0.14,
    kepala: [0, -0.12, 0.06],
    kanan: arah(0.62, 1, 0.3, 1.9),
    muka: [0, 0, 0.85 * exp(-t * 2), 0.12],
    rasa: [-0.3, 0.45 * exp(-t * 1.5), 0, 0],
    ekor: luwes(t * 6),
  }),
  bingung: (t) => ({
    gepeng: napas(t),
    kepala: [luwes(t * 2.4) * 0.2, 0.02, 0.24],
    kanan: arah(0.95, 0.12, 0.6, 1.4),
    kiri: arah(-0.95, 0.12, 0.6, 1.4),
    rasa: [-0.8, 0, 0, 0],
    ekor: luwes(t * 1.5),
  }),
  // Dicolek: menggeliat dan tertawa sambil memegang perut
  geli: (t) => ({
    hadap: [sin(t * 17) * 0.16, 0.05, sin(t * 21) * 0.13],
    kepala: [sin(t * 19) * 0.12, 0.05, cos(t * 21) * 0.2],
    kanan: arah(-0.2, -0.32 + sin(t * 24) * 0.16, 0.95),
    kiri: arah(0.2, -0.32 + cos(t * 24) * 0.16, 0.95),
    kaki: [0, max(0, sin(t * 19)) * 0.09, 0, max(0, -sin(t * 19)) * 0.09],
    muka: [0, 0, 0.95, -0.12],
    rasa: [0, 0, 0, 1],
    gepeng: 1 + sin(t * 27) * 0.045,
    ekor: sin(t * 15),
  }),
  // Terbahak: badannya terguncang ke belakang, satu tangan memukul-mukul
  tertawa: (t) => {
    const g = abs(sin(t * 11));
    return {
      hadap: [sin(t * 5.5) * 0.12, -0.16 + g * 0.1, sin(t * 5.5) * 0.1],
      kepala: [0, -0.26 + g * 0.2, sin(t * 5.5) * 0.16],
      kanan: arah(0.62, -0.1 - g * 0.5, 0.8, 1.35),
      kiri: arah(0.25, -0.34, 0.95),
      kaki: [0, max(0, sin(t * 11)) * 0.08, 0, 0],
      muka: [0, 0, 0.7 + g * 0.3, -0.1],
      rasa: [-0.15, 0, 0, 1],
      gepeng: 1 + (g - 0.5) * 0.11,
      lebar: 1.25,
      ekor: sin(t * 11),
    };
  },
  // Kesal: alisnya turun, lalu meninju ke depan bergantian
  marah: (t) => {
    const f = t * 9;
    const a = max(0, sin(f)) ** 3;
    const b = max(0, -sin(f)) ** 3;
    return {
      hadap: [(a - b) * 0.42, 0.13, 0],
      kepala: [(b - a) * 0.3, 0.1, sin(t * 30) * 0.025],
      kanan: arah(0.42 - a * 0.36, 0.02 - a * 0.1, 0.7 + a, 0.95 + a * 2.1),
      kiri: arah(-0.42 + b * 0.36, 0.02 - b * 0.1, 0.7 + b, 0.95 + b * 2.1),
      kaki: [0, b * 0.06, 0, a * 0.06],
      muka: [0, 0, 0.34 + (a + b) * 0.4, 0.42],
      rasa: [1, 0, 0, 0],
      gepeng: 1 + (a + b) * 0.05,
      lebar: 1.35,
      ekor: 0.8 + sin(t * 18) * 0.4,
    };
  },
  // Bergaya: tangan di pinggang, kepalanya mengangguk pelan
  gaya: (t) => ({
    gepeng: napas(t * 1.6),
    hadap: [0.32 + luwes(t * 2) * 0.1, 0, luwes(t * 4) * 0.05],
    kepala: [-0.2, -0.1 + abs(sin(t * 4)) * 0.1, 0.12],
    kanan: arah(0.8, -0.36, 0.42, 1.05),
    kiri: arah(-0.92, 0.5 + luwes(t * 4) * 0.12, 0.35, 1.6),
    muka: [0, 1, 0, 0],
    ekor: luwes(t * 4),
  }),
  // Melompat ke tempat yang lebih tinggi atau turun
  lompat: (t, ke) => ({
    hadap: [ke * 0.5, -0.12, -ke * 0.08],
    kepala: [0, -0.16, 0],
    kaki: [-0.08, 0.12, 0.1, 0.04],
    kanan: arah(0.9, 0.7, 0.3, 1.7),
    kiri: arah(-0.9, 0.7, 0.3, 1.7),
    muka: [0, 0.3, 0.6, -0.1],
    gepeng: 1.12,
    ekor: -0.8 + sin(t * 9) * 0.2,
  }),
  manja: (t) => ({
    gepeng: napas(t),
    hadap: [0, 0, luwes(t * 2.6) * 0.07],
    kepala: [0, 0.04, luwes(t * 2.6) * 0.2],
    kanan: arah(-0.42, 0.24, 0.9, 1.05),
    kiri: arah(0.42, 0.24, 0.9, 1.05),
    muka: [0, 0, 0, -0.06],
    rasa: [0, 0, 1, 0],
    ekor: luwes(t * 3),
  }),
  kaget: (t) => ({
    gepeng: 1 + exp(-t * 6) * 0.26 + sin(t * 40) * 0.012,
    kepala: [sin(t * 34) * 0.03, -0.05, 0],
    kanan: arah(0.95, 0.35, 0.3, 1.4),
    kiri: arah(-0.95, 0.35, 0.3, 1.4),
    muka: [0, 0, 1, 0.22],
    rasa: [-1, 1, 0, 0],
    ekor: 1.2 + sin(t * 40) * 0.1,
  }),
  // Kedua tangan dirapatkan di dada, lalu membungkuk dua kali
  terimakasih: (t) => {
    const b = max(0, sin(min(t, 2.6) * (TAU / 1.3) - 0.9));
    return {
      hadap: [0, b * 0.42, 0],
      kepala: [0, b * 0.3, 0],
      kanan: arah(-0.52, 0.02, 0.8),
      kiri: arah(0.52, 0.02, 0.8),
      muka: [0, 1, 0, 0],
      ekor: luwes(t * 3),
    };
  },
  // Pitbul yang mengejar
  buru: (t, ke) => {
    const f = t * 21;
    return {
      hadap: [ke * 0.85, 0.24, sin(f) * 0.05],
      kepala: [-ke * 0.25, -0.06, sin(f) * 0.05],
      kaki: kayuh(f, 0.32, 0.2),
      kanan: arah(0.4, 0.15 + sin(f) * 0.35, 0.95, 1.35),
      kiri: arah(-0.4, 0.15 - sin(f) * 0.35, 0.95, 1.35),
      muka: [0, 0, 0.55 + abs(sin(t * 9)) * 0.45, sin(f) * 0.6],
      rasa: [1, 0, 0, 0],
      gepeng: 1 + sin(f * 2) * 0.05,
      ekor: sin(f * 1.4),
    };
  },
  // Lebah dan kupu-kupu
  terbang: (t, ke) => ({
    hadap: [
      ke > 0 ? -0.55 : Math.PI + 0.55,
      sin(t * 5) * 0.12,
      sin(t * 7) * 0.14,
    ],
  }),
  hinggap: (t) => ({
    hadap: [sin(t * 2) * 0.45, -0.3 + sin(t * 3) * 0.2, sin(t * 2.6) * 0.3],
  }),
};
