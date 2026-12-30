"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { matikanNotif } from "@/lib/pemberitahuan";

export default function TombolKeluar({ className }) {
  const [keluar, setKeluar] = useState(false);
  return (
    <button
      type="button"
      disabled={keluar}
      onClick={async () => {
        setKeluar(true);
        // HP yang sudah keluar tidak boleh lagi menerima kabar pelanggan
        await matikanNotif().catch(() => null);
        const hasil = await fetch("/api/auth/logout", {
          method: "POST",
        }).catch(() => null);
        if (hasil?.ok) window.location.assign("/");
        else setKeluar(false);
      }}
      className={`cursor-pointer disabled:opacity-60 ${className}`}
    >
      <LogOut aria-hidden="true" size={20} />
      {keluar ? "Sedang keluar" : "Keluar"}
    </button>
  );
}
