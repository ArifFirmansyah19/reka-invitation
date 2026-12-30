// Suara Oyen, dibuat langsung di browser tanpa file rekaman. Tiap huruf hidup
// jadi satu suku kata kecil bernada kucing, jadi bunyinya mengikuti kata yang
// sedang diucapkan.
const FORMAN = {
  a: [1050, 1750, 1],
  i: [420, 2900, 0.75],
  u: [440, 1050, 0.7],
  e: [640, 2450, 0.85],
  o: [700, 1200, 0.85],
};
// Bentuk mulut tiap huruf: [bukaan, lebar]
export const BENTUK_MULUT = {
  a: [0.95, 1.05],
  i: [0.35, 1.5],
  u: [0.4, 0.62],
  e: [0.6, 1.35],
  o: [0.75, 0.7],
};

// ctx boleh OfflineAudioContext, dipakai saat menguji
export function buatSuara(ctx) {
  const keras = ctx.createGain();
  keras.gain.value = 0.8;
  const rata = ctx.createDynamicsCompressor();
  keras.connect(rata);
  rata.connect(ctx.destination);
  let bising;
  const desau = () => {
    if (!bising) {
      bising = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = bising.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource();
    s.buffer = bising;
    s.loop = true;
    return s;
  };
  const selubung = (t, naik, tahan, turun, puncak) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(puncak, t + naik);
    g.gain.setValueAtTime(puncak, t + naik + tahan);
    g.gain.exponentialRampToValueAtTime(0.0001, t + naik + tahan + turun);
    g.connect(keras);
    return g;
  };
  // Satu bunyi bersuara: nada dan huruf hidupnya bergeser dari titik ke titik
  const suara = (t, lama, nada, huruf, puncak) => {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    const lembut = ctx.createOscillator();
    lembut.type = "triangle";
    const g = selubung(
      t,
      Math.min(0.03, lama * 0.25),
      lama * 0.4,
      lama * 0.5,
      puncak,
    );
    nada.forEach((f, i) => {
      const w = t + (lama * i) / Math.max(1, nada.length - 1);
      for (const x of [o, lembut])
        if (i) x.frequency.linearRampToValueAtTime(f, w);
        else x.frequency.setValueAtTime(f, t);
    });
    [0, 1].forEach((n) => {
      const b = ctx.createBiquadFilter();
      b.type = "bandpass";
      b.Q.value = n ? 7 : 4;
      huruf.forEach((h, i) => {
        const w = t + (lama * i) / Math.max(1, huruf.length - 1);
        if (i) b.frequency.linearRampToValueAtTime(FORMAN[h][n], w);
        else b.frequency.setValueAtTime(FORMAN[h][n], t);
      });
      const v = ctx.createGain();
      v.gain.value = n ? 0.7 : 1.5;
      o.connect(b);
      b.connect(v);
      v.connect(g);
    });
    const v = ctx.createGain();
    v.gain.value = 0.22;
    lembut.connect(v);
    v.connect(g);
    for (const x of [o, lembut]) {
      x.start(t);
      x.stop(t + lama + 0.05);
    }
  };
  const kini = () => ctx.currentTime + 0.01;
  const nadaBunyi = (t, jenis, dari, ke, lama, puncak) => {
    const o = ctx.createOscillator();
    o.type = jenis;
    o.frequency.setValueAtTime(dari, t);
    o.frequency.exponentialRampToValueAtTime(ke, t + lama);
    o.connect(selubung(t, 0.008, lama * 0.25, lama * 0.7, puncak));
    o.start(t);
    o.stop(t + lama + 0.05);
  };
  const hembus = (t, jenis, f, lama, puncak) => {
    const s = desau();
    const b = ctx.createBiquadFilter();
    b.type = jenis;
    b.frequency.value = f;
    s.connect(b);
    b.connect(selubung(t, 0.005, lama * 0.3, lama * 0.7, puncak));
    s.start(t);
    s.stop(t + lama + 0.05);
  };

  return {
    // naik: kata terakhir di kalimat tanya, nadanya meninggi
    suku(huruf, { awal, naik } = {}) {
      const dasar = 560 + (Math.random() - 0.5) * 90 + (awal ? 55 : 0);
      const n = naik
        ? [dasar, dasar * 1.42]
        : [dasar * 0.94, dasar * 1.1, dasar * 0.9];
      suara(kini(), 0.1, n, [huruf], 0.52 * FORMAN[huruf][2]);
    },
    meong() {
      const t = kini();
      suara(t, 0.62, [500, 800, 760, 430], ["i", "a", "a", "o", "u"], 0.42);
    },
    geli() {
      const t = kini();
      for (let i = 0; i < 6; i++) {
        const f = 830 - i * 34 + (i % 2) * 70;
        suara(t + i * 0.115, 0.075, [f, f * 1.12], ["i"], 0.32);
        hembus(t + i * 0.115, "highpass", 3200, 0.04, 0.05);
      }
    },
    tertawa() {
      const t = kini();
      for (let i = 0; i < 9; i++) {
        const f = 700 - i * 22 + (i % 3) * 40;
        const w = t + i * 0.15 + (i > 4 ? 0.12 : 0);
        hembus(w, "bandpass", 1700, 0.05, 0.12);
        suara(w + 0.03, 0.1, [f * 1.12, f * 0.86], ["a", "a"], 0.44);
      }
    },
    geram() {
      const t = kini();
      suara(t, 0.7, [250, 330, 290, 380], ["u", "o", "a", "e"], 0.4);
      for (let i = 0; i < 14; i++)
        hembus(t + i * 0.05, "lowpass", 420 + i * 14, 0.034, 0.4);
      hembus(t + 0.72, "highpass", 2600, 0.38, 0.2);
      [0.9, 1.25, 1.6].forEach((d) => {
        nadaBunyi(t + d, "sine", 240, 70, 0.12, 0.42);
        hembus(t + d, "lowpass", 1200, 0.06, 0.3);
      });
    },
    dengkur() {
      const t = kini();
      for (let i = 0; i < 30; i++)
        hembus(t + i * 0.042, "lowpass", i % 15 < 8 ? 230 : 170, 0.036, 0.7);
      suara(t + 0.1, 0.4, [520, 700, 560], ["u", "i", "u"], 0.16);
    },
    kaget() {
      suara(kini(), 0.34, [620, 1250, 1050], ["i", "a", "a"], 0.42);
    },
    teriak() {
      const t = kini();
      suara(
        t,
        0.95,
        [760, 1120, 980, 1100, 900, 700],
        ["a", "a", "a", "a"],
        0.36,
      );
    },
    pikir() {
      suara(kini(), 0.5, [430, 400, 470], ["u", "u"], 0.2);
    },
    aha() {
      const t = kini();
      suara(t, 0.1, [560, 600], ["a"], 0.3);
      suara(t + 0.15, 0.26, [760, 900, 820], ["a", "a"], 0.36);
      [1318, 1760].forEach((f, i) =>
        nadaBunyi(t + 0.16 + i * 0.08, "sine", f, f, 0.28, 0.1),
      );
    },
    jatuh() {
      nadaBunyi(kini(), "sine", 1500, 320, 0.9, 0.12);
    },
    mendarat() {
      const t = kini();
      nadaBunyi(t, "sine", 210, 60, 0.2, 0.5);
      hembus(t, "lowpass", 900, 0.12, 0.2);
      nadaBunyi(t + 0.03, "triangle", 260, 520, 0.16, 0.1);
    },
    guk() {
      const t = kini();
      for (const d of [0, 0.27]) {
        nadaBunyi(t + d, "sawtooth", 270, 105, 0.15, 0.34);
        nadaBunyi(t + d, "square", 190, 80, 0.13, 0.13);
        hembus(t + d, "bandpass", 850, 0.12, 0.34);
      }
    },
    dengung(lama) {
      const t = kini();
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = 205;
      const goyang = ctx.createOscillator();
      goyang.frequency.value = 5.5;
      const jauh = ctx.createGain();
      jauh.gain.value = 24;
      goyang.connect(jauh);
      jauh.connect(o.frequency);
      const b = ctx.createBiquadFilter();
      b.type = "bandpass";
      b.frequency.value = 620;
      b.Q.value = 1.1;
      o.connect(b);
      b.connect(selubung(t, 0.25, lama - 0.7, 0.45, 0.17));
      for (const x of [o, goyang]) {
        x.start(t);
        x.stop(t + lama + 0.1);
      }
    },
    kelip() {
      const t = kini();
      [1046, 1318, 1568, 2093].forEach((f, i) =>
        nadaBunyi(t + i * 0.09, "sine", f, f, 0.32, 0.08),
      );
    },
    bisu(ya) {
      keras.gain.setTargetAtTime(ya ? 0 : 0.8, ctx.currentTime, 0.02);
    },
    bangun() {
      if (ctx.state === "suspended") ctx.resume?.().catch(() => {});
    },
    tutup() {
      ctx.close?.().catch(() => {});
    },
  };
}
