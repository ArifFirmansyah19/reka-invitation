"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";

export default function SalinLink({ tautan, gaya = "utama" }) {
  const [disalin, setDisalin] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(tautan);
          setDisalin(true);
          setTimeout(() => setDisalin(false), 2000);
        } catch {
          window.prompt("Salin dari sini:", tautan);
        }
      }}
      className={`gap-2 ${gayaTombol(gaya)}`}
    >
      {disalin ? (
        <Check aria-hidden="true" size={18} />
      ) : (
        <Copy aria-hidden="true" size={18} />
      )}
      <span aria-live="polite">{disalin ? "Disalin" : "Salin link"}</span>
    </button>
  );
}
