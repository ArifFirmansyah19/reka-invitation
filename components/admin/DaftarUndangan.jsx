"use client";

import { Check, ChevronRight, Copy, ExternalLink, Images } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Status, waktuAcara } from "./Bagian";
import Saringan from "./Saringan";
import { gayaTombol } from "./gaya";

function SalinLink({ tautan, pasangan }) {
  const [disalin, setDisalin] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(tautan);
          setDisalin(true);
          setTimeout(() => setDisalin(false), 2000);
        } catch {
          window.prompt("Salin dari sini:", tautan);
        }
      }}
      aria-label={`${disalin ? "Link disalin" : "Salin link"} ${pasangan}`}
      title={disalin ? "Link disalin" : "Salin link"}
      className={gayaTombol("ikon")}
    >
      {disalin ? (
        <Check
          aria-hidden="true"
          size={20}
          strokeWidth={3}
          className="text-hijau"
        />
      ) : (
        <Copy aria-hidden="true" size={18} />
      )}
    </button>
  );
}

// Yang masih ditunggu sebelum undangannya aktif
function ditunggu(u) {
  if (u.status_pesanan === "batal") return "Pesanannya dibatalkan";
  if (u.keadaan === "habis") return "Masa tayangnya habis";
  if (u.keadaan === "nonaktif") return "Sedang dimatikan";
  if (!["draf", "menunggu"].includes(u.keadaan)) return "";
  if (u.cara === "admin")
    return !u.tanggapan
      ? "Belum ditanggapi pemesan"
      : u.tanggapan.cocok
        ? "Sudah cocok, tinggal dipublikasikan"
        : u.tanggapan.selesai_pada
          ? "Sudah direvisi, tunggu pemesan"
          : "Pemesan minta revisi";
  if (!u.lunas_pada) return "Belum dibayar";
  return u.keadaan === "menunggu"
    ? "Menunggu kamu setujui"
    : "Lunas, belum ditayangkan";
}

const KOLOM =
  "md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_178px]";

// Satu baris satu undangan. Barisnya membuka detail, dua tombol kecil di
// kanannya untuk link undangan yang sudah aktif.
function Baris({ u, tema, situs }) {
  const aktif = u.keadaan === "aktif";
  const tautan = `${situs}/u/${u.slug}`;
  const tunggu = ditunggu(u);
  const pembuat = u.cara === "admin" ? "Dibuat admin" : "Dari pelanggan";
  return (
    <div className="flex items-center gap-1 transition-colors hover:bg-kabut/70 lg:px-3">
      <Link
        href={`/admin/undangan/${u.id}`}
        className={`flex min-w-0 flex-1 items-center gap-3.5 rounded-lg py-3 ${FOKUS}`}
      >
        <span
          aria-hidden="true"
          className="grid size-14 shrink-0 place-items-center rounded-lg bg-kabut text-tepi"
          style={u.latar ? { background: u.latar } : undefined}
        >
          {!u.latar && <Images size={20} />}
        </span>
        <span
          className={`min-w-0 flex-1 leading-snug md:items-center md:gap-x-5 ${KOLOM}`}
        >
          <span className="block min-w-0">
            <span className="block truncate text-[17px] font-bold">
              {u.pasangan}
            </span>
            <span className="block truncate text-sm text-redup">
              {pembuat}
              <span className="max-md:hidden">, tema {tema}</span>
              <span className="md:hidden">
                , {waktuAcara(u.sisa).toLowerCase()}
              </span>
            </span>
          </span>
          <span className="block min-w-0 max-md:hidden">
            <span className="block truncate font-semibold">
              {uraiTanggal(u.tanggal_acara).pendek}
            </span>
            <span className="block truncate text-sm text-redup">
              {waktuAcara(u.sisa)}
            </span>
          </span>
          <span className="block min-w-0 max-md:hidden">
            {tunggu ? (
              <span className="text-redup">{tunggu}</span>
            ) : (
              <>
                <span className="block truncate font-semibold">
                  Dibuka {u.dibuka} kali
                </span>
                <span className="block truncate text-sm text-redup">
                  {u.hadir} akan hadir
                </span>
              </>
            )}
          </span>
          <span className="block max-md:mt-1.5 md:text-right">
            <Status id={u.keadaan} />
            {u.berakhir_pada && (
              <span className="block text-sm text-redup max-md:hidden">
                {u.keadaan === "habis" ? "Habis" : "Sampai"}{" "}
                {uraiTanggal(hariJakarta(u.berakhir_pada)).pendek}
              </span>
            )}
          </span>
        </span>
        <ChevronRight
          aria-hidden="true"
          size={20}
          className={`shrink-0 text-redup ${aktif ? "max-md:hidden" : ""}`}
        />
      </Link>
      {/* Lebarnya tetap supaya kolom di laptop sejajar */}
      <div className="flex shrink-0 justify-end md:w-21">
        {aktif && (
          <>
            <SalinLink tautan={tautan} pasangan={u.pasangan} />
            <a
              href={tautan}
              target="_blank"
              rel="noreferrer"
              aria-label={`Buka undangan ${u.pasangan}`}
              title="Buka undangan"
              className={gayaTombol("ikon")}
            >
              <ExternalLink aria-hidden="true" size={19} />
            </a>
          </>
        )}
      </div>
    </div>
  );
}

export default function DaftarUndangan({ undangan, tema, awal, situs }) {
  // Yang pertama terlihat semua undangan aktif, dari pelanggan maupun admin
  const mulai =
    awal ?? (undangan.some((u) => u.keadaan === "aktif") ? "aktif" : "semua");
  return (
    <Saringan
      status={["aktif", "draf", "menunggu", "habis", "nonaktif"]}
      awal={mulai}
      kosong="Belum ada undangan. Mulai dari menu Buat undangan."
      butir={undangan.map((u) => ({
        kunci: u.id,
        status: u.keadaan,
        kata: `${u.nomor} ${u.pasangan} ${u.nama} ${u.email} ${u.slug}`,
        isi: (
          <Baris
            u={u}
            tema={tema.find((t) => t.id === u.tema_id)?.nama ?? u.tema_id}
            situs={situs}
          />
        ),
      }))}
    />
  );
}
