"use client";

import { FileText, Image as Gambar, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FotoProfil from "@/components/admin/FotoProfil";
import { FOKUS } from "@/components/landing/gaya";
import { KABAR_CHAT } from "@/lib/sinyal";
import { adalahFoto } from "@/lib/berkasChat";
import Centang from "./Centang";
import { BAR_CHAT } from "./latar";

function Ringkasan({ o }) {
  if (o.dihapus) return <i>Pesan dihapus</i>;
  if (!o.berkas) return o.isi;
  const Ikon = adalahFoto(o.berkas) ? Gambar : FileText;
  return (
    <>
      <Ikon aria-hidden="true" size={16} className="mr-1 inline -mt-0.5" />
      {o.isi || (adalahFoto(o.berkas) ? "Foto" : o.berkas.nama)}
    </>
  );
}

// Daftar obrolan di halaman admin, yang terbaru di atas
export default function DaftarChat({ daftar, terpilih }) {
  const router = useRouter();
  const [cari, setCari] = useState("");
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
  const kata = cari.trim().toLowerCase();
  const hasil = daftar.filter((o) =>
    `${o.nama} ${o.email}`.toLowerCase().includes(kata),
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white lg:shadow-[0_18px_44px_-26px_rgb(78_18_33/0.6)] lg:ring-1 lg:ring-garis">
      <div className={`p-3 lg:p-4 ${BAR_CHAT}`}>
        <p className="mb-3 text-2xl font-bold tracking-[-0.03em] max-lg:hidden">
          Chat
        </p>
        <label className="flex min-h-12 items-center gap-2.5 rounded-full bg-white px-4 text-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white">
          <Search aria-hidden="true" size={19} className="text-redup" />
          <input
            type="search"
            aria-label="Cari pelanggan"
            placeholder="Cari nama atau email"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-redup"
          />
        </label>
      </div>
      <ul className="relative min-h-0 flex-1 overflow-y-auto">
        {!hasil.length && (
          <li className="p-5 text-pretty text-redup">
            {daftar.length
              ? "Tidak ada yang cocok."
              : "Belum ada chat. Pesan dari pelanggan akan muncul di sini."}
          </li>
        )}
        {hasil.map((o) => (
          <li key={o.id} className="border-b border-garis last:border-0">
            <Link
              href={`/admin/chat/${o.id}`}
              aria-current={o.id === terpilih ? "page" : undefined}
              className={`flex items-center gap-3 px-4 py-3 ${o.id === terpilih ? "bg-ceri-muda" : "hover:bg-kabut"} ${FOKUS}`}
            >
              <span className="relative shrink-0">
                <FotoProfil pengguna={o} className="size-12 text-lg" />
                {o.online && (
                  <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-white bg-[#2ecc71]">
                    <span className="sr-only">online</span>
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 truncate font-bold">
                    {o.nama}
                  </span>
                  <span className="shrink-0 text-xs text-redup">{o.kapan}</span>
                </span>
                <span className="flex items-center gap-2">
                  {o.dari_admin && !o.dihapus && (
                    <Centang sampai={o.diterima} dibaca={o.dibaca} />
                  )}
                  <span
                    className={`min-w-0 flex-1 truncate text-[15px] ${o.baru ? "font-semibold" : "text-redup"}`}
                  >
                    <Ringkasan o={o} />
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
    </div>
  );
}
