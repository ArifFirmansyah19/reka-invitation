"use client";

import { useEffect, useRef } from "react";

// Kaca berembun di depan foto. Embunnya terusap sendiri saat sampul dibuka,
// beberapa titik air mengalir turun, dan tamu boleh ikut mengusapnya.
const USAPAN = [
  [0.02, 0.36],
  [0.5, 0.27],
  [1, 0.34],
  [0.55, 0.46],
  [0, 0.5],
  [0.5, 0.62],
  [1, 0.6],
  [0.5, 0.76],
  [0.08, 0.72],
];
// letak, mulai (detik), kecepatan, jarak tempuh
const ALIRAN = [
  [0.05, 2.6, 0.07, 0.3],
  [0.94, 3.6, 0.06, 0.24],
];
const MULAI = 0.9;
const LAMA = 2.7;

// Angka acak yang selalu sama
const acak = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

// Titik di sepanjang usapan, dihaluskan supaya tidak patah
function titik(p) {
  const u = p * (USAPAN.length - 1);
  const i = Math.min(USAPAN.length - 2, Math.floor(u));
  const k = u - i;
  const h = k * k * (3 - 2 * k);
  const [a, b] = [USAPAN[i], USAPAN[i + 1]];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * h];
}

function embunkan(x, foto, posisi, l, t) {
  // Foto dikecilkan sekali lalu dibesarkan lagi, hasilnya buram dan ringan
  const kecil = document.createElement("canvas");
  kecil.width = 26;
  kecil.height = Math.max(1, Math.round((26 * t) / l));
  const [px = 50, py = 50] = posisi.match(/[\d.]+/g)?.map(Number) ?? [];
  const s = Math.max(
    kecil.width / foto.naturalWidth,
    kecil.height / foto.naturalHeight,
  );
  const [fl, ft] = [foto.naturalWidth * s, foto.naturalHeight * s];
  kecil
    .getContext("2d")
    .drawImage(
      foto,
      ((kecil.width - fl) * px) / 100,
      ((kecil.height - ft) * py) / 100,
      fl,
      ft,
    );
  x.globalCompositeOperation = "source-over";
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = "high";
  x.drawImage(kecil, 0, 0, l, t);
  x.fillStyle = "rgb(226 232 236 / 0.4)";
  x.fillRect(0, 0, l, t);
  // Butir air
  for (let i = 0; i < 420; i++) {
    const r = l * (0.0014 + 0.0042 * acak(i + 900) ** 3);
    const [bx, by] = [acak(i) * l, acak(i + 400) * t];
    x.fillStyle = "rgb(40 48 56 / 0.2)";
    x.beginPath();
    x.arc(bx, by + r * 0.35, r, 0, 7);
    x.fill();
    x.fillStyle = "rgb(255 255 255 / 0.5)";
    x.beginPath();
    x.arc(bx, by - r * 0.15, r * 0.8, 0, 7);
    x.fill();
  }
}

function usap(x, cx, cy, r, kuat = 0.5) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgb(0 0 0 / ${kuat})`);
  g.addColorStop(0.62, `rgb(0 0 0 / ${kuat * 0.8})`);
  g.addColorStop(1, "rgb(0 0 0 / 0)");
  x.globalCompositeOperation = "destination-out";
  x.fillStyle = g;
  x.fillRect(cx - r, cy - r, r * 2, r * 2);
}

export default function KacaEmbun({ alamat, posisi, className }) {
  const kanvas = useRef(null);

  useEffect(() => {
    const c = kanvas.current;
    const x = c.getContext("2d");
    const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mati = false;
    let bingkai = 0;
    const r = Math.min(devicePixelRatio || 1, 2);
    const l = (c.width = Math.max(1, Math.round(c.clientWidth * r)));
    const t = (c.height = Math.max(1, Math.round(c.clientHeight * r)));

    const foto = new Image();
    foto.src = alamat;
    foto
      .decode()
      .then(() => {
        if (mati) return;
        embunkan(x, foto, posisi, l, t);
        const jalan = (dari, ke) => {
          for (let p = dari; p < ke; p += 0.006) {
            const [ux, uy] = titik(p);
            usap(x, ux * l, uy * t, l * 0.27, 0.34);
          }
        };
        if (tenang) {
          jalan(0, 1);
          return;
        }
        const awal = performance.now();
        let sudah = 0;
        const turun = ALIRAN.map(() => 0);
        const gambar = (kini) => {
          const w = (kini - awal) / 1000;
          const p = Math.min(1, Math.max(0, (w - MULAI) / LAMA));
          if (p > sudah) {
            jalan(sudah, p);
            sudah = p;
          }
          let masih = p < 1;
          ALIRAN.forEach(([ax, mulai, laju, jauh], i) => {
            const y = Math.min(jauh, Math.max(0, w - mulai) * laju);
            if (y < jauh) masih = true;
            for (let d = turun[i]; d < y; d += 0.002)
              usap(
                x,
                (ax + 0.006 * Math.sin(d * 60 + i)) * l,
                (0.04 + d) * t,
                l * 0.006,
                0.7,
              );
            turun[i] = Math.max(turun[i], y);
          });
          if (masih) bingkai = requestAnimationFrame(gambar);
        };
        bingkai = requestAnimationFrame(gambar);
      })
      .catch(() => {});
    return () => {
      mati = true;
      cancelAnimationFrame(bingkai);
    };
  }, [alamat, posisi]);

  const usapJari = (e) => {
    if (e.pointerType === "mouse" && e.buttons === 0) return;
    const c = kanvas.current;
    const b = c.getBoundingClientRect();
    usap(
      c.getContext("2d"),
      ((e.clientX - b.left) / b.width) * c.width,
      ((e.clientY - b.top) / b.height) * c.height,
      c.width * 0.12,
      0.6,
    );
  };

  return (
    <canvas
      ref={kanvas}
      aria-hidden="true"
      className={className}
      onPointerDown={usapJari}
      onPointerMove={usapJari}
    />
  );
}
