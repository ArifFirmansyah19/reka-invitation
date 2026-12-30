"use client";

import { QrCode } from "lucide-react";
import Link from "next/link";
import { FOKUS } from "@/components/landing/gaya";
import { Status, waktuAcara } from "./Bagian";
import Saringan from "./Saringan";
import { gayaTombol } from "./gaya";

const keadaanGaleri = (g) =>
  !g.lunas ? "belum" : g.siap && g.dibuka ? "terima" : "tutup";

// Alasan tamu belum bisa mengirim foto, dari yang paling dulu harus dibereskan
const alasan = (g) =>
  !g.lunas
    ? "GaleryManten belum dibayar"
    : !g.aktif
      ? "Dimatikan admin"
      : g.keadaan !== "aktif"
        ? "Undangannya belum aktif"
        : !g.drive
          ? "Google Drive belum tersambung"
          : !g.dibuka
            ? "Ditutup pengantin"
            : "Tamu sudah bisa mengirim";

export default function DaftarGaleri({ galeri, situs }) {
  if (!galeri.length)
    return (
      <div className="grid justify-items-center gap-4 border-y border-garis px-5 py-12 text-center max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white">
        <p className="max-w-[44ch] text-redup">
          Belum ada undangan yang memakai GaleryManten. Pelanggan memesannya
          saat checkout, atau kamu pasangkan dari halaman undangannya.
        </p>
        <Link href="/admin/undangan" className={gayaTombol("utama")}>
          Pilih undangan
        </Link>
      </div>
    );
  return (
    <Saringan
      status={["terima", "tutup", "belum"]}
      butir={galeri.map((g) => ({
        kunci: g.id,
        status: keadaanGaleri(g),
        kata: `${g.nomor} ${g.pasangan} ${g.nama}`,
        isi: (
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/undangan/${g.id}/galeri`}
              className={`grid min-w-0 flex-1 items-center gap-x-6 gap-y-2 py-4 hover:bg-kabut/70 md:grid-cols-[1.2fr_1fr_1.2fr] md:px-3 ${FOKUS}`}
            >
              <span>
                <span className="block text-lg leading-snug font-bold">
                  {g.pasangan}
                </span>
                <span className="text-sm text-redup">
                  Pesanan no. {g.nomor}, {waktuAcara(g.sisa)}
                </span>
              </span>
              <span className="text-sm md:text-base">
                <span className="font-semibold">
                  {g.jumlah ? `${g.jumlah} foto masuk` : "Belum ada foto"}
                </span>
              </span>
              <span className="md:text-right">
                <Status id={keadaanGaleri(g)} />
                <span className="mt-1 block text-sm text-redup">
                  {alasan(g)}
                </span>
              </span>
            </Link>
            {g.lunas ? (
              <a
                href={`${situs}/g/${g.kode}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Buka halaman tamu ${g.pasangan}`}
                title="Buka halaman tamu"
                className={`shrink-0 ${gayaTombol("ikon")}`}
              >
                <QrCode aria-hidden="true" size={21} />
              </a>
            ) : (
              <span className="size-10 shrink-0" />
            )}
          </div>
        ),
      }))}
    />
  );
}
