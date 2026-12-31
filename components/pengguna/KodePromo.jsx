"use client";

import { BadgePercent, ChevronRight, Send, TicketPercent } from "lucide-react";
import { useActionState, useState } from "react";
import { KOLOM } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { pakaiKode } from "./aksi";

// Kode yang sudah terpasang bisa dilepas lagi
export default function KodePromo({ id, terpasang, hemat }) {
  const [hasil, kirim, menunggu] = useActionState(pakaiKode, null);
  const [buka, setBuka] = useState(false);
  const form = "mt-4 border-t border-garis pt-4";
  if (terpasang)
    return (
      <form action={kirim} className={form}>
        <input type="hidden" name="id" value={id} />
        <p className="flex items-center gap-2.5 rounded-xl bg-hijau-muda py-1.5 pr-1.5 pl-3.5 text-hijau-gelap lg:rounded">
          <BadgePercent aria-hidden="true" size={20} className="shrink-0" />
          <span className="min-w-0 flex-1 wrap-anywhere">
            Kode <strong>{terpasang}</strong> terpasang, hemat {rupiah(hemat)}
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
  if (!buka)
    return (
      <div className={form}>
        <button
          type="button"
          onClick={() => setBuka(true)}
          className={`flex min-h-13 w-full cursor-pointer items-center gap-2.5 rounded-xl border-[1.5px] border-dashed border-ceri bg-ceri-muda px-4 text-left font-bold text-ceri active:scale-[0.99] lg:rounded ${FOKUS}`}
        >
          <TicketPercent aria-hidden="true" size={21} className="shrink-0" />
          <span className="flex-1">Punya kode promo?</span>
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </div>
    );
  return (
    <form action={kirim} className={form}>
      <input type="hidden" name="id" value={id} />
      <div className="relative">
        <input
          name="kode"
          required
          autoFocus
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          enterKeyHint="send"
          aria-label="Kode promo"
          placeholder="Tulis kode promo"
          className={`pr-14! font-semibold uppercase placeholder:normal-case ${KOLOM}`}
        />
        <button
          type="submit"
          disabled={menunggu}
          aria-label={menunggu ? "Mengecek kode" : "Kirim kode promo"}
          title="Kirim"
          className={`absolute inset-y-1 right-1 grid w-11 cursor-pointer place-items-center rounded-lg bg-ceri text-white transition-colors hover:bg-ceri-tua disabled:opacity-60 lg:rounded ${FOKUS}`}
        >
          <Send
            aria-hidden="true"
            size={19}
            className={menunggu ? "animate-pulse" : ""}
          />
        </button>
      </div>
      <p role="alert" className="mt-2 font-semibold text-ceri empty:hidden">
        {!menunggu && hasil?.galat}
      </p>
    </form>
  );
}
