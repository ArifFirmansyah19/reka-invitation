"use client";

import {
  Banknote,
  BellRing,
  DatabaseBackup,
  MailCheck,
  MessageCircle,
  ReceiptText,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { Kosong } from "./Bagian";
import { bacaNotif } from "./aksi";
import { DAFTAR } from "./gaya";

const IKON = {
  pesanan: ReceiptText,
  bukti: Banknote,
  setujui: MailCheck,
  cadangan: DatabaseBackup,
  coba: BellRing,
  chat: MessageCircle,
};

export default function DaftarNotif({ daftar }) {
  const terbaru = daftar[0]?.id;
  // Tetap ditandai baru selama halamannya terbuka, walau sudah dicatat dibaca
  const [awal] = useState(
    () => new Set(daftar.filter((n) => n.baru).map((n) => n.id)),
  );
  // Begitu halaman ini dibuka, angkanya di lonceng kembali nol
  useEffect(() => {
    navigator.clearAppBadge?.()?.catch(() => {});
    if (terbaru) bacaNotif();
  }, [terbaru]);

  if (!daftar.length)
    return (
      <Kosong>
        Belum ada notifikasi. Pesanan dan pembayaran baru akan muncul di sini.
      </Kosong>
    );
  return (
    <ul className={DAFTAR}>
      {daftar.map((n) => {
        const Ikon = IKON[n.jenis] ?? BellRing;
        const baru = n.baru || awal.has(n.id);
        return (
          <li key={n.id} className="border-b border-garis">
            <Link
              href={n.tautan}
              className={`flex gap-4 py-4 hover:text-ceri ${FOKUS}`}
            >
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl ${baru ? "bg-ceri text-white" : "bg-kabut text-redup"}`}
              >
                <Ikon aria-hidden="true" size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block leading-snug wrap-anywhere ${baru ? "font-bold" : "font-semibold"}`}
                >
                  {n.judul}
                  {baru && <span className="sr-only">, baru</span>}
                </span>
                {n.isi && (
                  <span className="block text-sm text-redup wrap-anywhere">
                    {n.isi}
                  </span>
                )}
                <span className="mt-0.5 block text-sm text-redup">
                  {n.waktu}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
