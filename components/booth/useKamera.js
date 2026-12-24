"use client";

import { useEffect, useState } from "react";

const GALAT_KAMERA = {
  NotAllowedError:
    "Kameranya belum diizinkan. Buka pengaturan browser, izinkan kamera untuk web ini, lalu coba lagi.",
  NotFoundError: "Tidak ada kamera di perangkat ini. Coba buka dari HP.",
  NotReadableError:
    "Kameranya sedang dipakai aplikasi lain. Tutup dulu aplikasi itu.",
};

// Kamera menyala selama komponennya tampil dan menyala bernilai benar, lalu
// dimatikan
export default function useKamera(videoRef, depan, menyala) {
  const [keadaan, setKeadaan] = useState({ siap: false, galat: "" });
  useEffect(() => {
    if (!menyala) return;
    let batal = false;
    let aliran;
    (async () => {
      try {
        aliran = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: depan ? "user" : "environment",
            width: { ideal: 1920 },
            height: { ideal: 1440 },
          },
        });
        if (batal) return aliran.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = aliran;
        await videoRef.current.play();
        if (!batal) setKeadaan({ siap: true, galat: "" });
      } catch (e) {
        if (!batal)
          setKeadaan({
            siap: false,
            galat:
              GALAT_KAMERA[e.name] ??
              "Kameranya belum bisa dibuka. Coba lagi, atau pakai browser lain.",
          });
      }
    })();
    return () => {
      batal = true;
      aliran?.getTracks().forEach((t) => t.stop());
      setKeadaan({ siap: false, galat: "" });
    };
  }, [videoRef, depan, menyala]);
  return keadaan;
}
