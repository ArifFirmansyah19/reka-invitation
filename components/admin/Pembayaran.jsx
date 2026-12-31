"use client";

import { Check, ChevronRight, Landmark, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import IkonWa from "@/components/IkonWa";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { barisTagihan } from "@/lib/tagihan";
import { TAMBAHAN } from "@/lib/tambahan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Kepala, Kosong, Status } from "./Bagian";
import KirimInvoice from "./KirimInvoice";
import TerimaBukti, { SudahDiterima } from "./TerimaBukti";
import TolakBukti from "./TolakBukti";
import { DAFTAR, TOMBOL_HIJAU, TOMBOL_WA, gayaTombol } from "./gaya";

const JUDUL = "mb-4 text-xl font-bold tracking-[-0.02em]";
const pasangan = ({ pesanan: p }) =>
  p.undangan ? `${p.undangan.wanita} & ${p.undangan.pria}` : p.nama;

function Bukti({ b, onDiterima }) {
  const p = b.pesanan;
  const [terima, setTerima] = useState(false);
  const [tolak, setTolak] = useState(false);
  const rincian = barisTagihan(b.rincian, p.paket_nama);
  const wa = tautanWhatsApp(
    p.whatsapp,
    `Halo ${p.nama}, soal bukti bayar undangan ${pasangan(b)}:`,
  );
  return (
    <li className="grid gap-5 rounded-2xl bg-white p-4 sm:grid-cols-[190px_1fr] lg:rounded lg:border lg:border-garis lg:p-5">
      {b.foto ? (
        <a
          href={b.foto}
          target="_blank"
          rel="noreferrer"
          className={`block rounded-xl bg-kabut lg:rounded ${FOKUS}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={b.foto}
            alt={`Bukti bayar ${pasangan(b)}, buka ukuran penuh`}
            className="mx-auto max-h-72 object-contain"
          />
        </a>
      ) : (
        <p className="grid min-h-32 place-items-center bg-kabut p-3 text-center text-redup">
          Foto belum bisa dibuka
        </p>
      )}
      <div>
        <h3 className="text-lg font-bold">
          {TAMBAHAN[b.untuk] && `${TAMBAHAN[b.untuk].nama}, `}
          {pasangan(b)}
        </h3>
        <p className="text-3xl font-extrabold tracking-[-0.03em]">
          {rupiah(b.jumlah)}
        </p>
        {rincian.length > 1 && (
          <ul className="mt-1.5 max-w-72">
            {rincian.map((r) => (
              <li key={r.id} className="flex justify-between gap-4">
                <span>{r.nama}</span>
                <span className="tabular-nums">{rupiah(r.harga)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-1">
          Ke {b.tujuan}, dikirim{" "}
          {uraiTanggal(hariJakarta(b.dibuat_pada)).pendek}
        </p>
        {b.catatan && <p className="mt-1 text-redup">Catatan: {b.catatan}</p>}
        {b.untuk === "undangan" &&
          (b.rincian.undangan ?? b.jumlah) !== p.harga && (
            <p className="mt-1 font-semibold text-ceri">
              Harga pesanannya sekarang {rupiah(p.harga)}.
            </p>
          )}
        <Link
          href={`/admin/pesanan/${p.nomor}`}
          className={`mt-2 ${TAUTAN} ${FOKUS}`}
        >
          Pesanan no. {p.nomor}
        </Link>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setTerima(true)}
            className={`col-span-2 ${TOMBOL_HIJAU}`}
          >
            <span className="grid size-7 place-items-center rounded-full bg-white text-hijau">
              <Check aria-hidden="true" size={18} strokeWidth={3.4} />
            </span>
            Uangnya sudah masuk
          </button>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3! ${TOMBOL_WA}`}
            >
              <IkonWa className="size-5.5 shrink-0" />
              WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={() => setTolak(true)}
            className={`px-3! ${wa ? "" : "col-span-2"} ${gayaTombol("garis")}`}
          >
            <X
              aria-hidden="true"
              size={20}
              strokeWidth={2.6}
              className="text-ceri"
            />
            Tolak
          </button>
        </div>
        {terima && (
          <TerimaBukti
            b={b}
            pasangan={pasangan(b)}
            onTutup={() => setTerima(false)}
            onBerhasil={() => {
              setTerima(false);
              onDiterima(b);
            }}
          />
        )}
        {tolak && (
          <TolakBukti
            b={b}
            pasangan={pasangan(b)}
            onTutup={() => setTolak(false)}
          />
        )}
      </div>
    </li>
  );
}

export default function Pembayaran({
  pembayaran,
  invoice,
  situs,
  adaRekening,
}) {
  // Disimpan di sini, karena buktinya langsung pindah dari daftar
  const [diterima, setDiterima] = useState(null);
  const menunggu = pembayaran.filter((b) => b.status === "menunggu");
  const selesai = pembayaran.filter((b) => b.status !== "menunggu");
  return (
    <>
      {diterima && (
        <SudahDiterima
          b={diterima}
          pasangan={pasangan(diterima)}
          onTutup={() => setDiterima(null)}
        />
      )}
      <Kepala judul="Pembayaran pelanggan" />
      {adaRekening || (
        <Link
          href="/admin/pembayaran/rekening"
          className={`mb-6 flex items-center gap-3 rounded-2xl bg-kuning-muda p-4 font-semibold text-kuning-tua lg:rounded-lg ${FOKUS}`}
        >
          <Landmark aria-hidden="true" size={22} className="shrink-0" />
          <span className="flex-1">
            Belum ada rekening yang aktif, jadi pelanggan belum bisa membayar.
          </span>
          <ChevronRight aria-hidden="true" size={20} className="shrink-0" />
        </Link>
      )}
      <section>
        <h2 className={JUDUL}>
          {menunggu.length
            ? `${menunggu.length} bukti perlu dicek`
            : "Bukti masuk"}
        </h2>
        {menunggu.length === 0 && (
          <Kosong>
            Belum ada bukti baru. Bukti dari pelanggan muncul di sini.
          </Kosong>
        )}
        <ul className="grid gap-4 xl:grid-cols-2">
          {menunggu.map((b) => (
            <Bukti key={b.id} b={b} onDiterima={setDiterima} />
          ))}
        </ul>
      </section>

      <KirimInvoice daftar={invoice} situs={situs} />

      {selesai.length > 0 && (
        <section className="mt-10">
          <h2 className={JUDUL}>Sudah dicek</h2>
          <ul className={DAFTAR}>
            {selesai.map((b) => (
              <li
                key={b.id}
                className="flex items-center gap-4 border-b border-garis py-3.5"
              >
                <div className="mr-auto min-w-0">
                  <Link
                    href={`/admin/pesanan/${b.pesanan.nomor}`}
                    className={`font-bold hover:text-ceri ${FOKUS}`}
                  >
                    {pasangan(b)}
                  </Link>
                  <p className="text-sm text-redup wrap-anywhere">
                    {TAMBAHAN[b.untuk] && `${TAMBAHAN[b.untuk].nama}, `}
                    {b.rincian.booth && "dengan RekaBooth, "}
                    {b.rincian.suara && "dengan RekaVoice, "}
                    {b.rincian.galeri && "dengan GaleryManten, "}
                    {rupiah(b.jumlah)}, {b.tujuan}
                    {b.alasan && `. ${b.alasan}`}
                  </p>
                </div>
                {b.foto && (
                  <a
                    href={b.foto}
                    target="_blank"
                    rel="noreferrer"
                    className={`${TAUTAN} ${FOKUS}`}
                  >
                    Bukti
                  </a>
                )}
                <Status id={b.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
