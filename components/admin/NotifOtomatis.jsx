"use client";

import { useEffect } from "react";
import {
  KABAR_NOTIF,
  SUDAH_CEK,
  notifDimatikan,
  nyalakanNotif,
} from "@/lib/pemberitahuan";
import { kunciNotif, pasangNotif } from "./aksi";

// Keluar dari akun ikut mematikan notifikasi di perangkat ini. Begitu admin
// masuk lagi, dinyalakan lagi sendiri selama izinnya masih ada dan tidak
// dimatikan lewat tombol Matikan.
export default function NotifOtomatis() {
  useEffect(() => {
    if (!("PushManager" in window) || !("Notification" in window)) return;
    if (Notification.permission !== "granted" || notifDimatikan()) return;
    try {
      if (sessionStorage.getItem(SUDAH_CEK)) return;
    } catch {
      // Tidak bisa dicatat, cukup diperiksa lagi lain kali
    }
    (async () => {
      const kunci = await kunciNotif();
      const l = kunci && (await nyalakanNotif(kunci));
      if (!l || (await pasangNotif(l)).galat) return;
      sessionStorage.setItem(SUDAH_CEK, "1");
      window.dispatchEvent(new Event(KABAR_NOTIF));
    })().catch(() => null);
  }, []);
  return null;
}
