"use client";

import { useActionState } from "react";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { TAUTAN, FOKUS } from "@/components/landing/gaya";
import { pakaiKode } from "./aksi";

// Kode yang sudah terpasang bisa dilepas lagi
export default function KodePromo({ id, terpasang }) {
  const [hasil, kirim, menunggu] = useActionState(pakaiKode, null);
  if (terpasang)
    return (
      <form action={kirim} className="mt-3 flex flex-wrap items-center gap-x-4">
        <input type="hidden" name="id" value={id} />
        <p>
          Kode <strong>{terpasang}</strong> terpasang.
        </p>
        <button type="submit" disabled={menunggu} className={TAUTAN}>
          Lepas
        </button>
      </form>
    );
  return (
    <details className="mt-3">
      <summary
        className={`inline-flex min-h-11 cursor-pointer items-center font-semibold ${FOKUS}`}
      >
        Punya kode promo?
      </summary>
      <form action={kirim} className="flex max-w-sm gap-2.5 pt-1">
        <input type="hidden" name="id" value={id} />
        <input
          name="kode"
          required
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          aria-label="Kode promo"
          className={`${KOLOM} uppercase`}
        />
        <button
          type="submit"
          disabled={menunggu}
          className={`shrink-0 ${gayaTombol("garis")}`}
        >
          {menunggu ? "Mengecek" : "Pakai"}
        </button>
      </form>
      <p role="alert" className="mt-2 font-semibold text-ceri empty:hidden">
        {hasil?.galat}
      </p>
    </details>
  );
}
