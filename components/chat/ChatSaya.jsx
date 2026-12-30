"use client";

import { MessageCircle, MessagesSquare } from "lucide-react";
import { useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import RuangChat from "./RuangChat";

const CEPAT = [
  "Bagaimana cara bayarnya?",
  "Kapan undangan saya tayang?",
  "Saya mau revisi",
];
const CARA = [
  ["sini", "Di sini", MessagesSquare],
  ["wa", "WhatsApp", MessageCircle],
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
  const [cara, setCara] = useState("sini");
  const adaWa = admin.length > 0;
  return (
    <div className="flex h-full min-h-0 gap-6">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <h1 className="mb-5 text-4xl font-bold tracking-[-0.03em] max-lg:sr-only">
          Chat admin
        </h1>
        {adaWa && (
          <div
            role="group"
            aria-label="Chat lewat mana"
            className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-tinta/8 p-1 lg:hidden"
          >
            {CARA.map(([id, label, Ikon]) => (
              <button
                key={id}
                type="button"
                aria-pressed={cara === id}
                onClick={() => setCara(id)}
                className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg font-bold transition-colors ${cara === id ? "bg-white shadow-[0_1px_4px_rgb(31_27_29/0.15)]" : "text-redup"} ${FOKUS}`}
              >
                <Ikon aria-hidden="true" size={19} />
                {label}
              </button>
            ))}
          </div>
        )}
        <div
          className={`min-h-0 flex-1 flex-col ${cara === "sini" ? "flex" : "hidden lg:flex"}`}
        >
          <RuangChat
            awal={awal}
            cepat={CEPAT}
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
        {cara === "wa" && (
          <div className="lg:hidden">
            <PilihAdmin admin={admin} />
            <button
              type="button"
              onClick={() => setCara("sini")}
              className={`mt-4 w-full ${gayaTombol("garis")}`}
            >
              Chat di sini saja
            </button>
          </div>
        )}
      </div>
      {adaWa && (
        <aside className="w-76 shrink-0 pt-15 max-lg:hidden">
          <PilihAdmin admin={admin} />
        </aside>
      )}
    </div>
  );
}
