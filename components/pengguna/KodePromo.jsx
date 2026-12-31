"use client";

import { BadgePercent } from "lucide-react";
import { useActionState } from "react";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { pakaiKode } from "./aksi";

// Kode yang sudah terpasang bisa dilepas lagi
export default function KodePromo({ id, terpasang }) {
  const [hasil, kirim, menunggu] = useActionState(pakaiKode, null);
  const form = "mt-4 border-t border-garis pt-4";
  if (terpasang)
    return (
      <form action={kirim} className={form}>
        <input type="hidden" name="id" value={id} />
        <p className="flex items-center gap-2.5 rounded-xl bg-hijau-muda py-1.5 pr-1.5 pl-3.5 text-hijau-gelap lg:rounded">
          <BadgePercent aria-hidden="true" size={20} className="shrink-0" />
          <span className="min-w-0 flex-1 wrap-anywhere">
            Kode <strong>{terpasang}</strong> terpasang
          </span>
          <button
            type="submit"
            disabled={menunggu}
            className={`min-h-10 shrink-0 cursor-pointer rounded-lg px-3 font-bold ${FOKUS}`}
          >
            Lepas
          </button>
        </p>
      </form>
    );
  return (
    <form action={kirim} className={form}>
      <label htmlFor="kode-promo" className="mb-2 block font-semibold">
        Punya kode promo?
      </label>
      <input type="hidden" name="id" value={id} />
      <div className="flex gap-2.5">
        <input
          id="kode-promo"
          name="kode"
          required
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="Tulis kodenya"
          className={`placeholder:normal-case ${KOLOM} uppercase`}
        />
        <button
          type="submit"
          disabled={menunggu}
          className={`shrink-0 ${gayaTombol("garis")}`}
        >
          {menunggu ? "Mengecek" : "Pakai"}
        </button>
      </div>
      <p role="alert" className="mt-2 font-semibold text-ceri empty:hidden">
        {hasil?.galat}
      </p>
    </form>
  );
}
