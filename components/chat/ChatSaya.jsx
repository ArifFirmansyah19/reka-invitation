"use client";

import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { Jendela } from "@/components/admin/Formulir";
import { FOKUS } from "@/components/landing/gaya";
import RuangChat from "./RuangChat";
import { IKON_BAR } from "./latar";

const CEPAT = [
  "Bagaimana cara bayarnya?",
  "Kapan undangan saya tayang?",
  "Saya mau revisi",
];
// WhatsApp: pilih adminnya dulu, lalu aplikasinya langsung terbuka
function PilihAdmin({ admin }) {
  return (
    <div className="rounded-2xl bg-hijau-muda p-5 text-hijau-gelap lg:rounded-lg">
      <h2 className="text-xl font-bold tracking-[-0.02em]">Lewat WhatsApp</h2>
      <p className="mt-1 text-pretty">
        {admin.length > 1
          ? "Pilih adminnya, WhatsApp langsung terbuka."
          : "Tekan tombolnya, WhatsApp langsung terbuka."}
      </p>
      <ul className="mt-4 grid gap-3">
        {admin.map((a) => (
          <li key={a.href}>
            <a
              href={a.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex min-h-16 items-center gap-3.5 rounded-xl bg-white p-3 text-tinta transition-colors hover:bg-hijau-lembut active:scale-[0.98] ${FOKUS}`}
            >
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-hijau text-lg font-bold text-white"
              >
                {a.nomor}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block font-bold">Admin {a.nomor}</span>
                {a.nama && (
                  <span className="block text-sm text-redup">{a.nama}</span>
                )}
              </span>
              <MessageCircle
                aria-hidden="true"
                size={22}
                className="shrink-0 text-hijau"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ChatSaya({ awal, nama, admin }) {
  const [wa, setWa] = useState(false);
  const adaWa = admin.length > 0;
  return (
    <div className="flex h-full min-h-0 gap-6">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <h1 className="sr-only">Chat admin</h1>
        <RuangChat
          awal={awal}
          saya={nama}
          kembali="/user"
          kontak={admin}
          cepat={CEPAT}
          tambahan={
            adaWa && (
              <button
                type="button"
                aria-label="Chat lewat WhatsApp"
                onClick={() => setWa(true)}
                className={`lg:hidden ${IKON_BAR}`}
              >
                <MessageCircle aria-hidden="true" size={22} />
              </button>
            )
          }
          sambutan={
            <>
              <span className="block text-2xl font-bold tracking-[-0.03em]">
                Halo{nama && `, ${nama}`}!
              </span>
              <span className="mt-1.5 block text-redup">
                Mau tanya apa? Kalau admin sedang tidak di tempat, balasannya
                tetap masuk ke sini.
              </span>
            </>
          }
        />
      </div>
      {adaWa && (
        <aside className="w-76 shrink-0 max-lg:hidden">
          <PilihAdmin admin={admin} />
        </aside>
      )}
      {wa && (
        <Jendela judul="Chat lewat WhatsApp" onTutup={() => setWa(false)}>
          <PilihAdmin admin={admin} />
        </Jendela>
      )}
    </div>
  );
}
