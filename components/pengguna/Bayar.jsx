"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Status } from "@/components/admin/Bagian";
import Konfeti from "@/components/Konfeti";
import IkonWa from "@/components/IkonWa";
import { TOMBOL_WA, gayaTombol } from "@/components/admin/gaya";
import { Berhasil } from "@/components/coba/SimpanDraf";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { barisTagihan, totalTagihan, tulisInvoice } from "@/lib/tagihan";
import { TAMBAHAN } from "@/lib/tambahan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import CaraBayar from "./CaraBayar";
import Ditinjau from "./Ditinjau";
import Ditolak from "./Ditolak";
import Tahap from "./Tahap";
import { jejak, kurangIsi } from "./langkah";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const KARTU = "rounded-2xl bg-white p-5 lg:rounded lg:border lg:border-garis";

// Sesudah lunas: tanda berhasil, invoice, dan langkah berikutnya
function Selesai({ u, baris, invoice }) {
  const { nomor } = u.pesanan;
  // Sekali saja untuk tiap pesanan, waktu pertama kali dilihat
  const [rayakan, setRayakan] = useState(false);
  useEffect(() => {
    const kunci = `reka-rayakan-${nomor}`;
    try {
      if (localStorage.getItem(kunci)) return;
      localStorage.setItem(kunci, "1");
    } catch {
      return;
    }
    setRayakan(true);
  }, [nomor]);
  const isi = tulisInvoice({
    pasangan: u.pasangan,
    nomor,
    baris,
    lunas: true,
    alamat: invoice.alamat,
  });
  const perluDrive = baris.find((b) => b.id !== "undangan");
  return (
    <section className={`${KARTU} text-center`}>
      {rayakan && <Konfeti />}
      <Berhasil />
      <h1 className="mt-2 text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance">
        Pembayaranmu disetujui
      </h1>
      <p className="mx-auto mt-2 max-w-[42ch] text-pretty text-redup">
        Pesanan no. {nomor} sudah lunas. Terima kasih!
      </p>
      <div className="mx-auto mt-5 grid max-w-sm gap-2.5">
        {perluDrive ? (
          <Link
            href={`/user/undangan/${u.id}/${perluDrive.id}`}
            className={gayaTombol("utama")}
          >
            Siapkan {perluDrive.nama}
          </Link>
        ) : (
          <Link href={`/user/undangan/${u.id}`} className={gayaTombol("utama")}>
            Buka undangan saya
          </Link>
        )}
        {invoice.ke.includes("wa") && invoice.whatsapp && (
          <a
            href={tautanWhatsApp(invoice.whatsapp, isi)}
            target="_blank"
            rel="noopener noreferrer"
            className={TOMBOL_WA}
          >
            <IkonWa className="size-5.5 shrink-0" />
            Kirim invoice ke WhatsApp saya
          </a>
        )}
        <Link href="/user/invoice" className={gayaTombol("garis")}>
          Lihat invoice
        </Link>
      </div>
      {invoice.email && (
        <p className="mx-auto mt-4 max-w-[42ch] text-pretty text-redup">
          Invoicenya tersimpan di menu Invoice dan kami kirim ke{" "}
          <strong className="wrap-anywhere text-tinta">{invoice.email}</strong>.
        </p>
      )}
    </section>
  );
}

// untuk: "undangan" atau salah satu kunci TAMBAHAN. Tagihan tambahan tidak punya invoice
// sendiri. tagihan dan invoice hanya ada untuk undangan.
export default function Bayar({
  u,
  tagihan,
  invoice,
  rekening,
  foto,
  alamatFoto,
  kontak,
  untuk = "undangan",
}) {
  const tambahan = TAMBAHAN[untuk]?.nama;
  const { pesanan, pembayaran } = u;
  const baris = barisTagihan(tagihan, pesanan.paket_nama);
  const jumlah = tambahan ? pesanan.harga : totalTagihan(tagihan);
  const hemat = (pesanan.harga_normal ?? pesanan.harga) - pesanan.harga;
  const lunas = Boolean(pesanan.lunas_pada);
  const terakhir = pembayaran[0];
  const dicek = !lunas && terakhir?.status === "menunggu";
  const bisaBayar = !lunas && !dicek && pesanan.status !== "batal";
  const ditolak = bisaBayar && terakhir?.status === "ditolak";
  const selesai = !tambahan && lunas;
  // Setelah ditolak, formulirnya muncul sesudah langkahnya dipilih
  const [pilih, setPilih] = useState("");
  const form = useRef(null);
  useEffect(() => {
    if (pilih) form.current.scrollIntoView({ block: "start" });
  }, [pilih]);
  return (
    <>
      {bisaBayar && !tambahan ? (
        // Selama buktinya belum dikirim, pesanannya masih bisa diubah
        <Link
          href={`/user/undangan/${u.id}/bayar?langkah=pesanan`}
          className={`mb-4 ${TAUTAN} ${FOKUS}`}
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Kembali ke checkout
        </Link>
      ) : (
        <Link
          href={`/user/undangan/${u.id}${tambahan ? `/${untuk}` : ""}`}
          className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}
        >
          <ArrowLeft aria-hidden="true" size={18} />
          {tambahan ? `Kembali ke ${tambahan}` : "Kembali ke undangan"}
        </Link>
      )}
      {!tambahan && pesanan.status !== "batal" && (
        <Tahap
          {...jejak(
            u,
            !lunas ? "Bayar" : pesanan.cara === "admin" ? "Disusun" : "Tayang",
          )}
          className="-mx-2 mb-5 max-w-2xl lg:mx-0 lg:mb-8"
        />
      )}
      {selesai && (
        <div className="mb-4">
          <Selesai u={u} baris={baris} invoice={invoice} />
        </div>
      )}
      {dicek && (
        <div className="mb-4">
          <Ditinjau
            u={u}
            bukti={terakhir}
            email={invoice?.email}
            kontak={kontak}
            kembali={`/user/undangan/${u.id}${tambahan ? `/${untuk}` : ""}`}
            lagi={
              tambahan
                ? `Kembali ke ${tambahan}`
                : pesanan.cara !== "admin" && kurangIsi(u).length
                  ? "Lengkapi isi undangan"
                  : "Lihat undangan saya"
            }
          />
        </div>
      )}
      {ditolak && (
        <Ditolak
          u={u}
          alasan={terakhir.alasan}
          untuk={untuk}
          tambahan={tambahan}
          kontak={kontak}
          pilih={pilih}
          onPilih={setPilih}
        />
      )}
      <section className="rounded-3xl bg-ceri-tua p-5 text-white lg:rounded-lg lg:p-7">
        <h1 className="text-white/85">
          {tambahan
            ? `${tambahan} untuk undangan ${u.pasangan}`
            : `Total pesanan ${u.pasangan}`}
        </h1>
        <p className="mt-1 text-4xl font-extrabold tracking-[-0.035em]">
          <HargaCoret
            normal={jumlah + hemat}
            harga={jumlah}
            redup="text-white/80"
            susun
          />
        </p>
        {pesanan.promo_nama && (
          <p className="mt-1">Promo {pesanan.promo_nama}</p>
        )}
        {baris.length > 1 && (
          <ul className="mt-3 max-w-sm border-t border-white/25 pt-2.5">
            {baris.map((b) => (
              <li key={b.id} className="flex justify-between gap-4 py-0.5">
                <span>{b.nama}</span>
                <span className="tabular-nums">{rupiah(b.harga)}</span>
              </li>
            ))}
          </ul>
        )}
        {pesanan.ket && <p className="mt-1">{pesanan.ket}</p>}
        <p
          className={`mt-2 text-lg font-semibold ${selesai || dicek || (ditolak && pilih !== "ulang") ? "hidden" : ""}`}
        >
          {lunas
            ? "Sudah lunas. Terima kasih!"
            : pesanan.status === "batal"
              ? "Pesanan ini dibatalkan."
              : "Bayar sesuai jumlah ini, ya."}
        </p>
      </section>

      <div ref={form} className="scroll-mt-20">
        {bisaBayar && (!ditolak || pilih) && (
          <CaraBayar
            key={pilih}
            hanyaBukti={pilih === "bukti"}
            tujuanLama={terakhir?.tujuan}
            u={u}
            jumlah={jumlah}
            rekening={rekening}
            alamatFoto={alamatFoto}
            untuk={untuk}
            kontak={kontak}
          />
        )}
      </div>
      <div className="mt-4 grid items-start gap-4 lg:mt-8 lg:grid-cols-2 lg:gap-10">
        {pembayaran.length > 0 && (
          <section className={KARTU}>
            <h2 className={JUDUL}>Bukti yang pernah dikirim</h2>
            <ul>
              {pembayaran.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center gap-4 border-b border-garis py-3 last:border-0"
                >
                  {foto[b.bukti] && (
                    <a
                      href={foto[b.bukti]}
                      target="_blank"
                      rel="noreferrer"
                      className={`shrink-0 rounded ${FOKUS}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={foto[b.bukti]}
                        alt="Buka foto bukti"
                        className="size-14 rounded object-cover"
                      />
                    </a>
                  )}
                  <span className="min-w-0">
                    <span className="block font-semibold wrap-anywhere">
                      {b.tujuan}
                    </span>
                    <span className="block text-sm text-redup">
                      {uraiTanggal(hariJakarta(b.dibuat_pada)).pendek},{" "}
                      {rupiah(b.jumlah)}
                    </span>
                  </span>
                  <span className="ml-auto shrink-0">
                    <Status id={b.status === "menunggu" ? "dicek" : b.status} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
