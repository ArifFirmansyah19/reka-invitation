"use client";

import { Check, Copy, Link2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";

const TOMBOL = `inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 font-bold text-hijau-tua transition-transform active:scale-[0.97] ${FOKUS}`;

// Alamat undangan yang sudah aktif, siap disalin atau dibagikan
export default function LinkUndangan({ alamat, pasangan }) {
  const [disalin, setDisalin] = useState(false);
  const [bisaBagi, setBisaBagi] = useState(false);
  useEffect(() => setBisaBagi(Boolean(navigator.share)), []);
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
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(alamat);
              setDisalin(true);
              setTimeout(() => setDisalin(false), 2000);
            } catch {
              window.prompt("Salin dari sini:", alamat);
            }
          }}
          className={TOMBOL}
        >
          {disalin ? (
            <Check aria-hidden="true" size={18} strokeWidth={3} />
          ) : (
            <Copy aria-hidden="true" size={18} />
          )}
          <span aria-live="polite">{disalin ? "Disalin" : "Salin link"}</span>
        </button>
        {bisaBagi && (
          <button
            type="button"
            onClick={() =>
              navigator
                .share({ title: `Undangan ${pasangan}`, url: alamat })
                .catch(() => null)
            }
            className={TOMBOL}
          >
            <Share2 aria-hidden="true" size={18} />
            Bagikan
          </button>
        )}
      </div>
    </div>
  );
}
