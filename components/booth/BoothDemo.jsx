"use client";

import Link from "next/link";
import { useState } from "react";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import BoothTamu from "./BoothTamu";

// RekaBooth yang bisa dicoba siapa saja. Fotonya tidak dikirim ke mana pun.
export default function BoothDemo({ bingkai, awal, ...acara }) {
  const [id, setId] = useState(awal);
  const [sibuk, setSibuk] = useState(false);
  const desain = bingkai.find((b) => b.id === id) ?? bingkai[0];
  return (
    <BoothTamu
      desain={desain}
      {...acara}
      onSibuk={setSibuk}
      demo={
        <>
          <div
            role="group"
            aria-label="Pilih template"
            className="mb-5 flex flex-wrap gap-2"
          >
            {bingkai.map((b) => (
              <button
                key={b.id}
                type="button"
                disabled={sibuk}
                aria-pressed={b.id === desain.id}
                onClick={() => setId(b.id)}
                className={`min-h-11 disabled:opacity-60 ${pilihan(b.id === desain.id)} ${FOKUS}`}
              >
                {b.nama}
              </button>
            ))}
          </div>
          <p className="mb-5 text-[15px]">
            Ini contoh. Fotomu tetap di HP kamu dan tidak dikirim ke mana pun.{" "}
            <Link
              href="/#booth"
              className={`font-bold underline underline-offset-4 ${FOKUS}`}
            >
              Tentang RekaBooth
            </Link>
          </p>
        </>
      }
    />
  );
}
