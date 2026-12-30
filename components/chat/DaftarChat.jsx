"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import FotoProfil from "@/components/admin/FotoProfil";
import { FOKUS } from "@/components/landing/gaya";
import { KABAR_CHAT } from "@/lib/sinyal";
import Centang from "./Centang";

// Daftar obrolan di halaman admin, yang terbaru di atas
export default function DaftarChat({ daftar, terpilih }) {
  const router = useRouter();
  useEffect(() => {
    let jeda;
    const segar = () => {
      clearTimeout(jeda);
      jeda = setTimeout(() => router.refresh(), 400);
    };
    window.addEventListener(KABAR_CHAT, segar);
    return () => {
      clearTimeout(jeda);
      window.removeEventListener(KABAR_CHAT, segar);
    };
  }, [router]);
  if (!daftar.length)
    return (
      <p className="p-5 text-pretty text-redup">
        Belum ada chat. Pesan dari pelanggan akan muncul di sini.
      </p>
    );
  return (
    <ul>
      {daftar.map((o) => (
        <li key={o.id} className="border-b border-garis last:border-0">
          <Link
            href={`/admin/chat/${o.id}`}
            aria-current={o.id === terpilih ? "page" : undefined}
            className={`flex items-center gap-3 px-4 py-3 ${o.id === terpilih ? "bg-ceri-muda" : "hover:bg-kabut"} ${FOKUS}`}
          >
            <FotoProfil pengguna={o} className="size-12 text-lg" />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate font-bold">
                  {o.nama}
                </span>
                <span className="shrink-0 text-xs text-redup">{o.kapan}</span>
              </span>
              <span className="flex items-center gap-2">
                {o.dari_admin && (
                  <Centang sampai={o.diterima} dibaca={o.dibaca} />
                )}
                <span
                  className={`min-w-0 flex-1 truncate text-[15px] ${o.baru ? "font-semibold" : "text-redup"}`}
                >
                  {o.isi}
                </span>
                {o.baru > 0 && (
                  <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-ceri px-1.5 text-xs font-bold text-white">
                    {o.baru}
                    <span className="sr-only"> belum dibaca</span>
                  </span>
                )}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
