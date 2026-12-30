"use client";

import { Check, Copy, Eye } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Status, waktuAcara } from "./Bagian";
import Saringan from "./Saringan";
import { gayaTombol } from "./gaya";

// Yang aktif membuka undangan asli. Yang lain hanya pratinjau, karena tamu
// memang belum atau tidak lagi bisa membukanya.
function TombolLink({ u, situs }) {
  const [disalin, setDisalin] = useState(false);
  const aktif = u.keadaan === "aktif";
  const tautan = `${situs}/u/${u.slug}`;
  return (
    <div className="flex shrink-0 items-center max-md:flex-col">
      <a
        href={aktif ? tautan : `/pratinjau/${u.id}`}
        target="_blank"
        rel="noreferrer"
        aria-label={`${aktif ? "Buka undangan" : "Lihat pratinjau"} ${u.pasangan}`}
        title={aktif ? "Buka undangan" : "Lihat pratinjau"}
        className={gayaTombol("ikon")}
      >
        <Eye aria-hidden="true" size={21} />
      </a>
      {aktif && (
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
          aria-label={`${disalin ? "Link disalin" : "Salin link"} ${u.pasangan}`}
          title={disalin ? "Link disalin" : "Salin link"}
          className={gayaTombol("ikon")}
        >
          {disalin ? (
            <Check
              aria-hidden="true"
              size={21}
              strokeWidth={3}
              className="text-hijau"
            />
          ) : (
            <Copy aria-hidden="true" size={19} />
          )}
        </button>
      )}
    </div>
  );
}

const Isi = ({ u, tema }) => (
  <Link
    href={`/admin/undangan/${u.id}`}
    className={`grid min-w-0 flex-1 items-center gap-x-6 gap-y-2 py-4 hover:bg-kabut/70 md:grid-cols-[1.3fr_1fr_1.3fr_190px] md:px-3 ${FOKUS}`}
  >
    <span>
      <span className="block text-lg leading-snug font-bold">{u.pasangan}</span>
      <span className="text-sm break-all text-redup">/u/{u.slug}</span>
    </span>
    <span className="text-sm md:text-base">
      <span className="font-semibold">{waktuAcara(u.sisa)}</span>
      <span className="block text-sm text-redup">
        Tema {tema}, dibuat {u.cara === "admin" ? "admin" : "pelanggan"}
      </span>
    </span>
    <span className="text-sm md:text-base">
      <span className="font-semibold">Dibuka {u.dibuka} kali</span>
      <span className="block text-sm text-redup">
        {u.pengunjung} tamu, {u.hadir} akan hadir
      </span>
    </span>
    <span className="md:text-right">
      <Status id={u.keadaan} />
      {u.berakhir_pada && (
        <span className="mt-1 block text-sm text-redup">
          {u.keadaan === "habis" ? "Habis" : "Sampai"}{" "}
          {uraiTanggal(hariJakarta(u.berakhir_pada)).pendek}
        </span>
      )}
    </span>
  </Link>
);

export default function DaftarUndangan({ undangan, tema, awal, situs }) {
  return (
    <Saringan
      status={["draf", "menunggu", "aktif", "habis", "nonaktif"]}
      awal={awal}
      kosong="Belum ada undangan. Mulai dari menu Buat undangan."
      butir={undangan.map((u) => ({
        kunci: u.id,
        status: u.keadaan,
        kata: `${u.nomor} ${u.pasangan} ${u.nama} ${u.email} ${u.slug}`,
        isi: (
          <div className="flex items-center gap-2">
            <Isi
              u={u}
              tema={tema.find((t) => t.id === u.tema_id)?.nama ?? u.tema_id}
            />
            <TombolLink u={u} situs={situs} />
          </div>
        ),
      }))}
    />
  );
}
