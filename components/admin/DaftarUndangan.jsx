"use client";

import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Hourglass,
  Images,
  Rocket,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Status, waktuAcara } from "./Bagian";
import { TombolAksi } from "./Formulir";
import Saringan from "./Saringan";
import { aturUndangan } from "./aksi";
import { gayaTombol } from "./gaya";

const Angka = ({ nama, children }) => (
  <div className="rounded-xl bg-kabut px-2 py-2.5 text-center">
    <dd className="text-xl leading-none font-extrabold tracking-[-0.02em] tabular-nums">
      {children}
    </dd>
    <dt className="mt-1 text-[13px] leading-tight text-redup">{nama}</dt>
  </div>
);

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
      aria-label={`Salin link ${pasangan}`}
      className={`px-3! ${gayaTombol("garis")}`}
    >
      {disalin ? (
        <Check
          aria-hidden="true"
          size={18}
          strokeWidth={3}
          className="text-hijau"
        />
      ) : (
        <Copy aria-hidden="true" size={18} />
      )}
      <span aria-live="polite">{disalin ? "Disalin" : "Salin link"}</span>
    </button>
  );
}

// Yang masih ditunggu sebelum undangannya aktif
function ditunggu(u) {
  if (u.status_pesanan === "batal") return "Pesanannya dibatalkan";
  if (!["draf", "menunggu"].includes(u.keadaan)) return null;
  if (!u.lunas_pada) return "Belum dibayar";
  if (u.keadaan === "menunggu") return "Menunggu kamu setujui";
  return u.cara === "admin"
    ? "Sudah lunas, tinggal disusun lalu ditayangkan"
    : "Sudah lunas, menunggu pelanggan menekan Tayangkan";
}

function Kartu({ u, tema, situs }) {
  const aktif = u.keadaan === "aktif";
  const tautan = `${situs}/u/${u.slug}`;
  const tunggu = ditunggu(u);
  const setujui =
    u.keadaan === "menunggu" && u.lunas_pada && u.status_pesanan !== "batal";
  return (
    <article className="flex h-full flex-col rounded-2xl bg-white p-4 lg:rounded-lg lg:border lg:border-garis lg:p-5">
      <Link
        href={`/admin/undangan/${u.id}`}
        className={`group flex gap-4 rounded-xl ${FOKUS}`}
      >
        <span
          aria-hidden="true"
          className="grid h-28 w-21 shrink-0 max-[359px]:w-17 place-items-center rounded-xl bg-kabut text-tepi"
          style={u.latar ? { background: u.latar } : undefined}
        >
          {!u.latar && <Images size={24} />}
        </span>
        <span className="min-w-0 flex-1">
          <Status id={u.keadaan} />
          <span className="mt-1.5 block text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere group-hover:text-ceri">
            {u.pasangan}
          </span>
          <span className="mt-0.5 block text-sm text-redup">
            {uraiTanggal(u.tanggal_acara).pendek},{" "}
            {waktuAcara(u.sisa).toLowerCase()}
          </span>
          <span className="block text-sm text-redup">
            {tema}, dibuat {u.cara === "admin" ? "admin" : "pelanggan"}
          </span>
        </span>
      </Link>
      {tunggu && (
        <p
          className={`mt-3.5 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 leading-snug font-semibold ${u.lunas_pada && u.status_pesanan !== "batal" ? "bg-kuning-muda text-kuning-tua" : "bg-kabut text-redup"}`}
        >
          <Hourglass aria-hidden="true" size={18} className="shrink-0" />
          {tunggu}
        </p>
      )}
      {!tunggu && (
        <>
          <dl className="mt-3.5 grid grid-cols-3 gap-2">
            <Angka nama="dibuka">{u.dibuka}</Angka>
            <Angka nama="tamu">{u.pengunjung}</Angka>
            <Angka nama="akan hadir">{u.hadir}</Angka>
          </dl>
          <p className="mt-3 text-sm text-redup">
            <span className="font-semibold break-all text-tinta">
              /u/{u.slug}
            </span>
            {u.berakhir_pada &&
              `, ${u.keadaan === "habis" ? "habis" : "sampai"} ${uraiTanggal(hariJakarta(u.berakhir_pada)).pendek}`}
          </p>
        </>
      )}
      <div className="mt-auto grid auto-cols-fr grid-flow-col items-start gap-2.5 pt-4 [&_:is(form,button)]:w-full [&_a]:whitespace-nowrap [&_button]:px-3! [&_svg]:shrink-0">
        <a
          href={aktif ? tautan : `/pratinjau/${u.id}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`${aktif ? "Buka undangan" : "Lihat hasil"} ${u.pasangan}`}
          className={`px-3! ${gayaTombol("garis")}`}
        >
          {aktif ? (
            <ExternalLink aria-hidden="true" size={18} />
          ) : (
            <Eye aria-hidden="true" size={19} />
          )}
          {aktif ? "Buka" : "Lihat hasil"}
        </a>
        {aktif && <SalinLink tautan={tautan} pasangan={u.pasangan} />}
        {setujui && (
          <TombolAksi
            aksi={aturUndangan}
            data={{ id: u.id, tindakan: "setujui" }}
            gaya="utama"
          >
            <Rocket aria-hidden="true" size={18} />
            Tayangkan
          </TombolAksi>
        )}
      </div>
    </article>
  );
}

export default function DaftarUndangan({ undangan, tema, awal, situs }) {
  return (
    <Saringan
      kartu
      status={["draf", "menunggu", "aktif", "habis", "nonaktif"]}
      awal={awal}
      kosong="Belum ada undangan. Mulai dari menu Buat undangan."
      butir={undangan.map((u) => ({
        kunci: u.id,
        status: u.keadaan,
        kata: `${u.nomor} ${u.pasangan} ${u.nama} ${u.email} ${u.slug}`,
        isi: (
          <Kartu
            u={u}
            tema={tema.find((t) => t.id === u.tema_id)?.nama ?? u.tema_id}
            situs={situs}
          />
        ),
      }))}
    />
  );
}
