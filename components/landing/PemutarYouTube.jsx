"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { muatYouTube, pesanGagal } from "@/lib/youtube";

const SEDANG_MAIN = 1;

// Detik terakhir tiap video, supaya lagu berlanjut saat pemutarnya pindah tempat
const detikTerakhir = new Map();

// Aturan YouTube: pemutar harus terlihat, tidak tertutup, dan minimal
// 200 x 200 piksel. Jangan disembunyikan atau dikecilkan.
export default function PemutarYouTube({
  idVideo,
  nyala,
  onMulai,
  onGagal,
  className = "",
}) {
  const tempatRef = useRef(null);
  const pemutarRef = useRef(null);
  const saatMulai = useEffectEvent(onMulai);
  const saatGagal = useEffectEvent((kode) => onGagal(pesanGagal(kode)));

  useEffect(() => {
    let batal = false;
    const wadah = tempatRef.current;

    muatYouTube()
      .then((YT) => {
        if (batal) return;
        // YouTube mengganti elemen ini dengan iframe, jadi dibuat di luar React
        const sasaran = document.createElement("div");
        wadah.replaceChildren(sasaran);
        pemutarRef.current = new YT.Player(sasaran, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          videoId: idVideo,
          playerVars: {
            autoplay: 1,
            playsinline: 1,
            rel: 0,
            loop: 1,
            playlist: idVideo,
            start: detikTerakhir.get(idVideo) ?? 0,
            hl: "id",
          },
          events: {
            onStateChange: (e) => {
              if (e.data === SEDANG_MAIN && !batal) saatMulai();
            },
            onError: (e) => {
              if (!batal) saatGagal(e.data);
            },
          },
        });
      })
      .catch(() => {
        if (!batal) saatGagal();
      });

    // Berhenti saat pindah tab, lanjut lagi saat kembali
    let dijedaTab = false;
    const saatPindahTab = () => {
      const pemutar = pemutarRef.current;
      if (document.hidden) {
        dijedaTab = pemutar?.getPlayerState?.() === SEDANG_MAIN;
        if (dijedaTab) pemutar.pauseVideo();
      } else if (dijedaTab) {
        pemutar?.playVideo?.();
      }
    };
    document.addEventListener("visibilitychange", saatPindahTab);

    return () => {
      batal = true;
      document.removeEventListener("visibilitychange", saatPindahTab);
      const detik = pemutarRef.current?.getCurrentTime?.();
      if (detik) detikTerakhir.set(idVideo, Math.floor(detik));
      pemutarRef.current?.destroy?.();
      pemutarRef.current = null;
      wadah.replaceChildren();
    };
  }, [idVideo]);

  useEffect(() => {
    if (nyala) pemutarRef.current?.playVideo?.();
    else pemutarRef.current?.pauseVideo?.();
  }, [nyala]);

  return (
    <div
      ref={tempatRef}
      className={`min-h-50 min-w-50 overflow-hidden bg-black *:size-full ${className}`}
    />
  );
}
