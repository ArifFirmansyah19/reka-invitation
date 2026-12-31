"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { gayaTombol } from "./gaya";

export default function SalinTeks({ nilai, label, children, className = "" }) {
  const [disalin, setDisalin] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(nilai);
          setDisalin(true);
          setTimeout(() => setDisalin(false), 2000);
        } catch {
          window.prompt("Salin dari sini:", nilai);
        }
      }}
      className={`${className} ${gayaTombol("garis")}`}
    >
      {disalin ? (
        <Check
          aria-hidden="true"
          size={18}
          strokeWidth={3}
          className="shrink-0 text-hijau"
        />
      ) : (
        <Copy aria-hidden="true" size={18} className="shrink-0" />
      )}
      <span aria-live="polite">{disalin ? "Disalin" : children}</span>
    </button>
  );
}
