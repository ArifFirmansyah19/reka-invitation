"use client";

import { useId, useState } from "react";
import { KOLOM } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { salahEmail } from "@/lib/email";

// Kolom email yang langsung memberi tahu kalau tulisannya salah, setelah
// selesai diketik. Salah ketik yang umum bisa dibetulkan sekali tekan.
export default function KolomEmail({ value, onUbah, ket, ...lain }) {
  const id = useId();
  const [selesai, setSelesai] = useState(false);
  const isi = value ?? "";
  const salah = selesai && isi.trim() ? salahEmail(isi) : null;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        Email
      </label>
      <input
        id={id}
        type="email"
        inputMode="email"
        autoCapitalize="none"
        maxLength={254}
        value={isi}
        onChange={(e) => {
          setSelesai(false);
          onUbah(e.target.value);
        }}
        onBlur={() => setSelesai(true)}
        aria-invalid={Boolean(salah)}
        aria-describedby={`${id}-ket`}
        className={KOLOM}
        {...lain}
      />
      <div id={`${id}-ket`} aria-live="polite" className="text-sm">
        {salah ? (
          <span className="font-semibold text-ceri">
            {salah.galat}{" "}
            {salah.saran && (
              <button
                type="button"
                onClick={() => onUbah(salah.saran)}
                className={`min-h-9 cursor-pointer rounded-lg bg-ceri-muda px-3 font-bold ${FOKUS}`}
              >
                Ya, betulkan
              </button>
            )}
          </span>
        ) : (
          <span className="text-redup">{ket}</span>
        )}
      </div>
    </div>
  );
}
