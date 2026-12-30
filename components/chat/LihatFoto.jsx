"use client";

import { Download, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { alamatBerkasChat } from "@/lib/berkasChat";
import { IKON_BAR } from "./latar";

export default function LihatFoto({ b, onTutup }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={b.nama}
      onCancel={(e) => {
        e.preventDefault();
        onTutup();
      }}
      onClick={(e) => e.target === e.currentTarget && onTutup()}
      className="m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-black/92 text-white open:flex"
    >
      <div className="flex items-center gap-1 px-2 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2">
        <button
          type="button"
          aria-label="Tutup"
          onClick={onTutup}
          className={IKON_BAR}
        >
          <X aria-hidden="true" size={24} />
        </button>
        <p className="min-w-0 flex-1 truncate font-semibold">{b.nama}</p>
        {b.jalur && (
          <a
            href={alamatBerkasChat(b, true)}
            aria-label="Unduh foto"
            className={IKON_BAR}
          >
            <Download aria-hidden="true" size={22} />
          </a>
        )}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={b.url ?? alamatBerkasChat(b)}
        alt={b.nama}
        className="min-h-0 w-full flex-1 object-contain px-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      />
    </dialog>
  );
}
