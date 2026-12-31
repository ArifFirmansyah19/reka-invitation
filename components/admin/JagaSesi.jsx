"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gayaTombol } from "./gaya";

const MENIT = 60_000;
const BATAS = 60 * MENIT;
const INGATKAN = 58 * MENIT;
const LAPOR = 2 * MENIT;
const KUNCI = "reka-gerak";
// Halaman yang masih punya isian bisa menahan supaya tidak langsung ditutup
export const SESI_HABIS = "reka-sesi-habis";

const GERAK = ["pointerdown", "pointermove", "keydown", "wheel", "touchmove"];
const PILIHAN = { passive: true, capture: true };

// Dibagi ke semua tab, supaya tab yang ditinggal tidak mengeluarkan tab yang
// sedang dipakai
function baca(cadangan) {
  try {
    return Math.max(cadangan, Number(localStorage.getItem(KUNCI)) || 0);
  } catch {
    return cadangan;
  }
}
function catat(waktu) {
  try {
    localStorage.setItem(KUNCI, waktu);
  } catch {
    // Tidak bisa dibagi, tab ini tetap menghitung sendiri
  }
}

const akunKini = () => document.cookie.match(/(?:^|; )reka-akun=([^;]*)/)?.[1];

// Keluar otomatis setelah 1 jam tidak menyentuh layar, mengetik, atau
// menggerakkan mouse
export default function JagaSesi() {
  const [keadaan, setKeadaan] = useState("aman");
  const dialog = useRef(null);
  const habis = useRef(false);
  const waktu = useRef({ gerak: 0, catat: 0, lapor: 0 });
  const akun = useRef();

  const akhiri = useCallback(async () => {
    if (habis.current) return;
    habis.current = true;
    const boleh = window.dispatchEvent(
      new Event(SESI_HABIS, { cancelable: true }),
    );
    if (!boleh) setKeadaan("habis");
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    if (!boleh) return;
    const { pathname, search } = window.location;
    window.location.replace(
      `/login?pesan=sesi-habis&lanjut=${encodeURIComponent(pathname + search)}`,
    );
  }, []);

  const gerak = useCallback(() => {
    if (habis.current) return;
    const w = waktu.current;
    const kini = Date.now();
    // Laptop baru bangun dari tidur: sentuhan pertama tidak menghidupkan lagi
    if (kini - baca(w.gerak) >= BATAS) return akhiri();
    w.gerak = kini;
    if (kini - w.catat > 5000) {
      w.catat = kini;
      catat(kini);
      setKeadaan("aman");
    }
    if (kini - w.lapor < LAPOR) return;
    w.lapor = kini;
    fetch("/api/auth/aktif", { method: "POST" })
      .then((r) => r.status === 401 && akhiri())
      // Internet putus: dicoba lagi pada sentuhan berikutnya
      .catch(() => (w.lapor = 0));
  }, [akhiri]);

  useEffect(() => {
    const kini = Date.now();
    // Sentuhan pertama langsung dilaporkan
    waktu.current = { gerak: kini, catat: kini, lapor: 0 };
    catat(kini);
    akun.current = akunKini();
    const periksa = () => {
      if (habis.current) return;
      const diam = Date.now() - baca(waktu.current.gerak);
      if (diam >= BATAS) akhiri();
      else setKeadaan(diam >= INGATKAN ? "ingat" : "aman");
    };
    // Sentuhan di dalam pratinjau undangan juga dihitung
    const bingkai = new Set();
    const masukBingkai = () => {
      const b = document.activeElement;
      if (b?.tagName !== "IFRAME") return;
      try {
        const w = b.contentWindow;
        GERAK.forEach((n) => w.addEventListener(n, gerak, PILIHAN));
        bingkai.add(w);
        gerak();
      } catch {
        // Bingkai dari situs lain tidak bisa didengar
      }
    };
    GERAK.forEach((n) => window.addEventListener(n, gerak, PILIHAN));
    window.addEventListener("blur", masukBingkai);
    document.addEventListener("visibilitychange", periksa);
    const jam = setInterval(periksa, 10_000);
    return () => {
      clearInterval(jam);
      document.removeEventListener("visibilitychange", periksa);
      window.removeEventListener("blur", masukBingkai);
      GERAK.forEach((n) => {
        window.removeEventListener(n, gerak, PILIHAN);
        bingkai.forEach((w) => w.removeEventListener(n, gerak, PILIHAN));
      });
    };
  }, [akhiri, gerak]);

  // Sudah masuk lagi di tab lain: isian di halaman ini bisa dilanjutkan
  useEffect(() => {
    if (keadaan !== "habis") return;
    // Sesi lamanya harus terbukti berakhir dulu, baru dibuka lagi
    let berakhir = false;
    const cek = async () => {
      if (document.hidden) return;
      const d = await fetch("/api/auth/aktif", { cache: "no-store" })
        .then((r) => r.json())
        .catch(() => null);
      if (!d) return;
      if (!d.aktif) return void (berakhir = true);
      if (!berakhir) return;
      // Akun lain yang masuk tidak boleh melihat isian ini
      if (akunKini() !== akun.current) return window.location.reload();
      const kini = Date.now();
      waktu.current = { gerak: kini, catat: kini, lapor: kini };
      catat(kini);
      habis.current = false;
      setKeadaan("aman");
    };
    const jam = setInterval(cek, 3000);
    window.addEventListener("focus", cek);
    return () => {
      clearInterval(jam);
      window.removeEventListener("focus", cek);
    };
  }, [keadaan]);

  const tampil = keadaan !== "aman";
  useEffect(() => {
    const d = dialog.current;
    if (tampil && !d.open) d.showModal();
    if (!tampil && d.open) d.close();
  }, [tampil]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="judul-sesi"
      onCancel={(e) => e.preventDefault()}
      className={`m-auto w-[min(420px,calc(100vw-32px))] rounded-2xl bg-white p-6 text-tinta ${keadaan === "habis" ? "backdrop:bg-kabut" : "backdrop:bg-tinta/60"}`}
    >
      {keadaan === "habis" ? (
        <>
          <h2 id="judul-sesi" className="text-xl font-bold tracking-[-0.02em]">
            Sesimu sudah berakhir
          </h2>
          <p className="mt-2 text-redup">
            Isianmu masih ada di sini. Masuk lagi di tab baru, lalu kembali ke
            halaman ini untuk menyimpannya.
          </p>
          <a
            href="/login"
            target="_blank"
            rel="noopener"
            className={`mt-5 w-full ${gayaTombol("utama")}`}
          >
            Masuk lagi
          </a>
        </>
      ) : (
        <>
          <h2 id="judul-sesi" className="text-xl font-bold tracking-[-0.02em]">
            Masih di sana?
          </h2>
          <p className="mt-2 text-redup">
            Hampir 1 jam tidak ada kegiatan. Sebentar lagi kamu dikeluarkan
            otomatis.
          </p>
          <button
            type="button"
            onClick={gerak}
            className={`mt-5 w-full ${gayaTombol("utama")}`}
          >
            Tetap masuk
          </button>
        </>
      )}
    </dialog>
  );
}
