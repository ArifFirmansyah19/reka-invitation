"use client";

import { LogOut } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { matikanNotif } from "@/lib/pemberitahuan";
import { gayaTombol } from "./gaya";

function YakinKeluar({ onTutup }) {
  const ref = useRef(null);
  const id = useId();
  const [keadaan, setKeadaan] = useState("tanya");
  const proses = keadaan === "proses";
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const keluar = async () => {
    setKeadaan("proses");
    // HP yang sudah keluar tidak boleh lagi menerima kabar pelanggan
    await matikanNotif().catch(() => null);
    const hasil = await fetch("/api/auth/logout", { method: "POST" }).catch(
      () => null,
    );
    if (hasil?.ok) window.location.assign("/");
    else setKeadaan("gagal");
  };
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        // Menu di belakangnya tidak ikut tertutup
        e.stopPropagation();
        e.preventDefault();
        if (!proses) onTutup();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && !proses) onTutup();
      }}
      className="m-auto w-[min(380px,calc(100vw-32px))] max-w-none rounded-3xl bg-white text-center font-normal text-tinta shadow-[0_24px_60px_-20px_rgb(31_27_29/0.45)] backdrop:bg-tinta/35 backdrop:backdrop-blur-md motion-safe:animate-muncul"
    >
      <div className="p-6">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-ceri-muda text-ceri">
          <LogOut aria-hidden="true" size={26} />
        </span>
        <h2 id={id} className="mt-4 text-xl font-bold tracking-[-0.02em]">
          Yakin mau keluar?
        </h2>
        <p className="mt-1.5 text-pretty text-redup">
          Kamu perlu masuk lagi untuk membuka akunmu.
        </p>
        {keadaan === "gagal" && (
          <p role="alert" className="mt-3 font-semibold text-ceri">
            Belum berhasil keluar. Cek internetmu, lalu coba lagi.
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            autoFocus
            disabled={proses}
            onClick={onTutup}
            className={gayaTombol("garis")}
          >
            Tidak
          </button>
          <button
            type="button"
            disabled={proses}
            onClick={keluar}
            className={gayaTombol("utama")}
          >
            {proses ? "Keluar..." : "Ya, keluar"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default function TombolKeluar({ className }) {
  const [tanya, setTanya] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setTanya(true)}
        className={`cursor-pointer ${className}`}
      >
        <LogOut aria-hidden="true" size={20} />
        Keluar
      </button>
      {tanya && <YakinKeluar onTutup={() => setTanya(false)} />}
    </>
  );
}
