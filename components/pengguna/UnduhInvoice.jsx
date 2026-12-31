"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";
import { simpanBerkas } from "@/lib/unduh";

export default function UnduhInvoice({ id, kode }) {
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");
  const unduh = async () => {
    setSibuk(true);
    setGalat("");
    try {
      const res = await fetch(`/user/invoice/${id}`);
      const jenis = res.headers.get("content-type") ?? "";
      if (!res.ok || !jenis.includes("pdf")) throw new Error("bukan PDF");
      await simpanBerkas(await res.blob(), `Invoice Reka ${kode}.pdf`);
    } catch {
      setGalat("Belum bisa diunduh. Cek internet, lalu coba lagi.");
    }
    setSibuk(false);
  };
  return (
    <>
      <button
        type="button"
        disabled={sibuk}
        onClick={unduh}
        aria-label={`Unduh PDF invoice ${kode}`}
        className={`max-sm:flex-1 ${gayaTombol("utama")}`}
      >
        <Download aria-hidden="true" size={19} />
        {sibuk ? "Menyiapkan" : "Unduh PDF"}
      </button>
      <p
        role="status"
        className="order-last w-full font-semibold text-ceri empty:hidden"
      >
        {galat}
      </p>
    </>
  );
}
