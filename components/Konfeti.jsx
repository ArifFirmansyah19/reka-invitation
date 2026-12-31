"use client";

import { useEffect, useRef } from "react";

const WARNA = [
  "#b80f3a",
  "#ff7a9a",
  "#ffc83f",
  "#05773b",
  "#3f8cff",
  "#ff9d3c",
];
const LAMA = 4200;
const acak = (a, b) => a + Math.random() * (b - a);

// Potongan kertas dan pita keriting. Meledak dari dua sudut bawah, disusul
// yang berjatuhan dari atas.
function buat(lebar, tinggi) {
  const kuat = Math.min(1.25, Math.max(0.8, tinggi / 850));
  const satu = (isi) => ({
    warna: WARNA[Math.floor(Math.random() * WARNA.length)],
    pita: Math.random() < 0.3,
    besar: acak(7, 12),
    putar: acak(0, 6.3),
    laju: acak(-0.09, 0.09),
    balik: acak(0, 6.3),
    lajuBalik: acak(0.08, 0.2),
    goyang: acak(0, 6.3),
    ...isi,
  });
  const ledakan = Array.from({ length: 44 }, (_, i) => {
    const kiri = i % 2 === 0;
    return satu({
      x: kiri ? -10 : lebar + 10,
      y: tinggi * 0.92,
      vx: (kiri ? 1 : -1) * acak(2, Math.min(15, lebar / 55 + 5)),
      vy: -acak(13, 25) * kuat,
      mulai: Math.floor(i / 2) * 12,
    });
  });
  const hujan = Array.from({ length: 22 }, () =>
    satu({
      x: acak(0, lebar),
      y: -30,
      vx: acak(-0.8, 0.8),
      vy: acak(1, 3),
      mulai: acak(500, 1800),
    }),
  );
  return [...ledakan, ...hujan];
}

function gambar(c, k) {
  c.save();
  c.translate(k.x, k.y);
  c.rotate(k.putar);
  c.fillStyle = k.warna;
  c.strokeStyle = k.warna;
  if (k.pita) {
    // Pita menjuntai yang ikut meliuk
    c.lineWidth = k.besar * 0.42;
    c.lineCap = "round";
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const x = Math.sin(i * 0.85 + k.balik) * k.besar * 0.6;
      const y = (i - 7) * k.besar * 0.34;
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
  } else {
    // Kertas yang berputar terlihat menipis lalu melebar lagi
    c.scale(1, Math.cos(k.balik));
    c.fillRect(-k.besar / 2, -k.besar * 0.32, k.besar, k.besar * 0.64);
  }
  c.restore();
}

// Sekali main, lalu hilang sendiri. Di atas semua jendela, tidak menghalangi
// tombol, dan tidak jalan kalau gerakan dimatikan di HP.
export default function Konfeti() {
  const ref = useRef(null);
  useEffect(() => {
    const kanvas = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lebar = window.innerWidth;
    const tinggi = window.innerHeight;
    const rapat = Math.min(2, window.devicePixelRatio || 1);
    kanvas.width = lebar * rapat;
    kanvas.height = tinggi * rapat;
    const c = kanvas.getContext("2d");
    const kertas = buat(lebar, tinggi);
    const mulai = performance.now();
    let lalu = mulai;
    let id;
    // Dibuka paling akhir, supaya letaknya di atas jendela yang ikut terbuka
    const buka = () => {
      try {
        kanvas.showPopover();
      } catch {
        // Browser lama: tetap tampil, hanya tidak di atas jendela
      }
    };
    const jalan = (kini) => {
      const umur = kini - mulai;
      const dt = Math.min(3, Math.max(0, (kini - lalu) / 16.7));
      lalu = kini;
      c.setTransform(rapat, 0, 0, rapat, 0, 0);
      c.clearRect(0, 0, lebar, tinggi);
      c.globalAlpha = Math.max(0, Math.min(1, (LAMA - umur) / 700));
      for (const k of kertas) {
        if (umur < k.mulai) continue;
        k.vy = Math.min(k.vy + 0.42 * dt, k.pita ? 2.6 : 3.4);
        k.vx *= 0.975 ** dt;
        k.goyang += 0.05 * dt;
        k.x += (k.vx + Math.sin(k.goyang) * 0.9) * dt;
        k.y += k.vy * dt;
        k.putar += k.laju * dt;
        k.balik += k.lajuBalik * dt;
        gambar(c, k);
      }
      if (umur < LAMA) id = requestAnimationFrame(jalan);
      else kanvas.hidePopover?.();
    };
    id = requestAnimationFrame((kini) => {
      buka();
      jalan(kini);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <canvas
      ref={ref}
      popover="manual"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0"
    />
  );
}
