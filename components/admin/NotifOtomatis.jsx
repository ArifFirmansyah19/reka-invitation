"use client";

import { useEffect } from "react";
import {
  KABAR_NOTIF,
  SUDAH_CEK,
  notifDimatikan,
  nyalakanNotif,
} from "@/lib/pemberitahuan";

// Keluar dari akun ikut mematikan notifikasi di perangkat ini. Begitu
// masuk lagi, dinyalakan lagi sendiri selama izinnya masih ada dan tidak
// dimatikan lewat tombol Matikan.
// kunci dan pasang: aksi server untuk admin atau pelanggan.
export default function NotifOtomatis({ kunci: ambilKunci, pasang }) {
  useEffect(() => {
    if (!("PushManager" in window) || !("Notification" in window)) return;
    if (Notification.permission !== "granted" || notifDimatikan()) return;
    try {
      if (sessionStorage.getItem(SUDAH_CEK)) return;
    } catch {
      // Tidak bisa dicatat, cukup diperiksa lagi lain kali
    }
    (async () => {
      const kunci = await ambilKunci();
      const l = kunci && (await nyalakanNotif(kunci));
      if (!l || (await pasang(l)).galat) return;
      sessionStorage.setItem(SUDAH_CEK, "1");
      window.dispatchEvent(new Event(KABAR_NOTIF));
    })().catch(() => null);
  }, [ambilKunci, pasang]);
  return null;
}
