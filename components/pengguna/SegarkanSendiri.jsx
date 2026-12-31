"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const JEDA = 20_000;
const LAMA = 30 * 60_000;

// Selama buktinya dicek admin, halamannya diperbarui sendiri. Berhenti setelah
// setengah jam, dan tidak jalan waktu layarnya ditutup.
export default function SegarkanSendiri() {
  const router = useRouter();
  useEffect(() => {
    const mulai = Date.now();
    const detak = setInterval(() => {
      if (Date.now() - mulai > LAMA) return clearInterval(detak);
      if (!document.hidden) router.refresh();
    }, JEDA);
    return () => clearInterval(detak);
  }, [router]);
  return null;
}
