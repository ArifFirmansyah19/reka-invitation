"use client";

import { Check, Copy, Link2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";

const TOMBOL = `inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 font-bold text-hijau-tua transition-transform active:scale-[0.97] ${FOKUS}`;

const IKON = `grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-white ${FOKUS}`;

// Alamat undangan yang sudah aktif, siap disalin atau dibagikan
export default function LinkUndangan({ alamat, pasangan, ringkas = false }) {
  const [disalin, setDisalin] = useState(false);
  const [bisaBagi, setBisaBagi] = useState(false);
  useEffect(() => setBisaBagi(Boolean(navigator.share)), []);
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(alamat);
      setDisalin(true);
      setTimeout(() => setDisalin(false), 2000);
    } catch {
      window.prompt("Salin dari sini:", alamat);
    }
  };
  const bagi = () =>
    navigator
      .share({ title: `Undangan ${pasangan}`, url: alamat })
      .catch(() => null);
  // Satu baris untuk kartu di daftar
  if (ringkas)
    return (
      <div className="flex min-w-0 items-center rounded-xl bg-hijau-muda pr-1 pl-3 text-hijau-tua">
        <a
          href={alamat}
          target="_blank"
          rel="noreferrer"
          className={`flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-lg font-semibold ${FOKUS}`}
        >
          <Link2 aria-hidden="true" size={18} className="shrink-0" />
          <span className="truncate">/u/{alamat.split("/u/")[1]}</span>
        </a>
        <button
          type="button"
          onClick={salin}
          aria-label={disalin ? "Link disalin" : "Salin link"}
          title="Salin link"
          className={IKON}
        >
          {disalin ? (
            <Check aria-hidden="true" size={19} strokeWidth={3} />
          ) : (
            <Copy aria-hidden="true" size={18} />
          )}
        </button>
        {bisaBagi && (
          <button
            type="button"
            onClick={bagi}
            aria-label="Bagikan link"
            title="Bagikan"
            className={IKON}
          >
            <Share2 aria-hidden="true" size={18} />
          </button>
        )}
      </div>
    );
  return (
    <div className="rounded-2xl bg-hijau-muda p-3 text-hijau-tua">
      <a
        href={alamat}
        target="_blank"
        rel="noreferrer"
        className={`flex min-h-11 items-center gap-2.5 rounded-lg px-1.5 pb-1 font-bold ${FOKUS}`}
      >
        <Link2 aria-hidden="true" size={21} className="shrink-0" />
        <span className="min-w-0 leading-snug wrap-anywhere">
          {alamat.replace(/^https?:\/\//, "")}
        </span>
      </a>
      <div className="mt-1.5 flex gap-2">
        <button type="button" onClick={salin} className={TOMBOL}>
          {disalin ? (
            <Check aria-hidden="true" size={18} strokeWidth={3} />
          ) : (
            <Copy aria-hidden="true" size={18} />
          )}
          <span aria-live="polite">{disalin ? "Disalin" : "Salin link"}</span>
        </button>
        {bisaBagi && (
          <button type="button" onClick={bagi} className={TOMBOL}>
            <Share2 aria-hidden="true" size={18} />
            Bagikan
          </button>
        )}
      </div>
    </div>
  );
}
