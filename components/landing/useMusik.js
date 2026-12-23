"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { berkasLagu } from "@/lib/lagu";
import { AWALAN_YOUTUBE } from "@/lib/youtube";

const KUNCI = "reka-musik";

function bacaPilihan() {
  try {
    return sessionStorage.getItem(KUNCI);
  } catch {
    return null;
  }
}

function simpanPilihan(nilai) {
  try {
    sessionStorage.setItem(KUNCI, nilai);
  } catch {
    // Mode privat bisa menolak penyimpanan, musik tetap jalan
  }
}

// Satu pengatur untuk lagu Reka (MP3) dan lagu YouTube, supaya tidak pernah
// berbunyi bersamaan. Browser menahan suara sampai halaman disentuh, jadi musik
// mulai pada sentuhan, klik, atau ketikan pertama.
export default function useMusik({ lagu, idVideo, laguCadangan }) {
  const audioRef = useRef(null);
  const [nyala, setNyala] = useState(false);
  // Berhenti sementara, misalnya saat tamu merekam suara
  const [jeda, setJeda] = useState(false);
  // Pesan untuk tiap video yang gagal, disimpan per id
  const [videoGagal, setVideoGagal] = useState({});

  const berhentiDulu = useCallback(() => setJeda(true), []);

  const pesanVideo = videoGagal[idVideo] ?? "";
  const pakaiVideo = Boolean(idVideo) && !pesanVideo;
  // Kalau video tidak bisa diputar, lagu Reka menggantikannya
  const idReka = lagu.startsWith(AWALAN_YOUTUBE) ? laguCadangan : lagu;

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.6;
    audio.preload = "none";
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!nyala || jeda || pakaiVideo) {
      audio.pause();
      return;
    }
    let batal = false;
    if (audio.dataset.lagu !== idReka) {
      audio.dataset.lagu = idReka;
      audio.src = berkasLagu(idReka);
    }
    audio.play().catch(() => {
      if (!batal) setNyala(false);
    });

    // Berhenti saat pindah tab, lanjut lagi saat kembali
    const saatPindahTab = () => {
      if (document.hidden) audio.pause();
      else audio.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", saatPindahTab);
    return () => {
      batal = true;
      document.removeEventListener("visibilitychange", saatPindahTab);
    };
  }, [nyala, jeda, pakaiVideo, idReka]);

  useEffect(() => {
    if (bacaPilihan() === "mati") return;
    const PEMICU = ["pointerup", "touchend", "keydown"];
    const lepasPemicu = () =>
      PEMICU.forEach((nama) => document.removeEventListener(nama, saatSentuh));
    function saatSentuh(e) {
      // Menggulir halaman belum dianggap izin suara oleh browser
      if (navigator.userActivation && !navigator.userActivation.isActive)
        return;
      lepasPemicu();
      // Tombol musik mengatur dirinya sendiri
      if (e.target instanceof Element && e.target.closest("[data-musik]"))
        return;
      setNyala(true);
    }
    PEMICU.forEach((nama) => document.addEventListener(nama, saatSentuh));
    return lepasPemicu;
  }, []);

  return {
    nyala: nyala && !jeda,
    jeda: setJeda,
    berhentiDulu,
    pakaiVideo,
    pesanVideo,
    daftarGagal: Object.keys(videoGagal).filter((id) => videoGagal[id]),
    nyalakan: () => {
      simpanPilihan("hidup");
      setJeda(false);
      setNyala(true);
    },
    // Dari tombol musik: video yang tadi gagal dicoba sekali lagi
    cobaLagi: () => {
      simpanPilihan("hidup");
      setJeda(false);
      setVideoGagal((lama) => ({ ...lama, [idVideo]: "" }));
      setNyala(true);
    },
    matikan: () => {
      simpanPilihan("mati");
      setNyala(false);
    },
    saatVideoGagal: (pesan) =>
      setVideoGagal((lama) => ({ ...lama, [idVideo]: pesan })),
  };
}
