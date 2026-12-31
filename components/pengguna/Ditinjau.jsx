"use client";

import { Check, Hourglass } from "lucide-react";
import Link from "next/link";
import IkonWa from "@/components/IkonWa";
import { TOMBOL_WA, gayaTombol } from "@/components/admin/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import KabariSaya from "./KabariSaya";
import SegarkanSendiri from "./SegarkanSendiri";

const jam = (waktu) =>
  new Date(waktu).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });

// Selama buktinya dicek admin. Halamannya berubah sendiri begitu disetujui.
export default function Ditinjau({ u, bukti, email, kontak, kembali, lagi }) {
  const urutan = [
    [
      "Bukti terkirim",
      `${uraiTanggal(hariJakarta(bukti.dibuat_pada)).pendek}, ${jam(bukti.dibuat_pada)}`,
    ],
    ["Ditinjau admin", "Biasanya di hari yang sama"],
    ["Disetujui", email ? `Invoice dikirim ke ${email}` : "Langsung aktif"],
  ];
  return (
    <section className="rounded-2xl bg-white p-5 text-center lg:rounded lg:border lg:border-garis lg:p-8">
      <SegarkanSendiri />
      <span className="mx-auto grid size-18 place-items-center rounded-full bg-kuning-muda text-kuning-tua">
        <Hourglass
          aria-hidden="true"
          size={32}
          className="motion-safe:animate-pasir"
        />
      </span>
      <h1 className="mt-4 text-[26px] leading-tight font-bold tracking-[-0.03em] text-balance">
        Pembayaranmu sedang ditinjau
      </h1>
      <p className="mx-auto mt-1.5 max-w-[38ch] text-pretty text-redup">
        Pesanan no. {u.pesanan.nomor}. Kami akan segera mengabarimu.
      </p>
      <ol className="mx-auto mt-6 max-w-sm text-left">
        {urutan.map(([nama, ket], i) => (
          <li key={nama} className="relative flex gap-3.5 pb-5 last:pb-0">
            {i < 2 && (
              <span
                aria-hidden="true"
                className={`absolute top-7 bottom-0 left-[13px] w-0.5 ${i ? "bg-garis" : "bg-hijau"}`}
              />
            )}
            <span
              aria-hidden="true"
              className={`relative grid size-7 shrink-0 place-items-center rounded-full ${["bg-hijau text-white", "bg-kuning-muda", "border-2 border-garis"][i]}`}
            >
              {i === 0 && <Check size={16} strokeWidth={3} />}
              {i === 1 && (
                <span className="size-2.5 rounded-full bg-kuning-tua motion-safe:animate-pulse" />
              )}
            </span>
            <span className={`leading-snug ${i === 2 ? "text-redup" : ""}`}>
              <span className="block font-bold">{nama}</span>
              <span className="text-sm text-redup wrap-anywhere">{ket}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mx-auto mt-6 grid max-w-md gap-3">
        <KabariSaya />
        <Link href={kembali} className={gayaTombol("utama")}>
          {lagi}
        </Link>
        {kontak.map((k) => (
          <a
            key={k.href}
            href={k.href}
            target="_blank"
            rel="noopener noreferrer"
            className={TOMBOL_WA}
          >
            <IkonWa className="size-5.5 shrink-0" />
            Tanya {k.nama}
          </a>
        ))}
      </div>
    </section>
  );
}
