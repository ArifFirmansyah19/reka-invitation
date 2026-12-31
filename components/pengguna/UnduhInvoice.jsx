"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";

const iPhone = () =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

function simpan(file) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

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
      const file = new File([await res.blob()], `Invoice Reka ${kode}.pdf`, {
        type: "application/pdf",
      });
      // Di iPhone lewat menu Bagikan, supaya bisa dipilih Simpan ke File
      if (iPhone() && navigator.canShare?.({ files: [file] }))
        await navigator.share({ files: [file] }).catch((e) => {
          if (e.name !== "AbortError") simpan(file);
        });
      else simpan(file);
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
