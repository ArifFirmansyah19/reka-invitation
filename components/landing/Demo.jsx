"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { MUSIK_SENDIRI } from "@/lib/lagu";
import { TEMA } from "@/lib/tema";
import { AWALAN_YOUTUBE, KELOMPOK_YOUTUBE } from "@/lib/youtube";
import { hitungMundur, uraiTanggal } from "@/lib/tanggal";
import GantiLagu from "./GantiLagu";
import Kelopak from "./Kelopak";
import PemutarYouTube from "./PemutarYouTube";
import Sampul from "./Sampul";
import UnggahFoto from "./UnggahFoto";
import { FOKUS, FOKUS_TERANG, JUDUL, TOMBOL_UTAMA, WADAH } from "./gaya";

const KOLOM = `min-h-13 w-full rounded border-[1.5px] border-tepi bg-white px-3.5 text-[17px] text-tinta ${FOKUS}`;

function Kolom({ id, label, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

function IsiUndangan({ tema, pasangan, tamu, pemutar, onTutup }) {
  // Saat undangan sedang ditutup, videonya langsung dilepas supaya tidak dobel
  const masihTampil = useIsPresent();
  const [sekarang] = useState(() => Date.now());
  const [jawaban, setJawaban] = useState("");
  const tanggal = uraiTanggal(pasangan.tanggal);
  const fotoSendiri = pasangan.foto.map(
    (f) => `url("${f.url}") ${f.posisi} / cover`,
  );
  const fotoUtama = fotoSendiri[0] ?? tema.foto;
  const galeri = fotoSendiri.length ? fotoSendiri.slice(1) : tema.galeri;

  return (
    <motion.div
      className="absolute inset-0"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ backgroundColor: tema.gelap }}
    >
      <div
        tabIndex={0}
        role="region"
        aria-label="Isi undangan"
        className="h-full overflow-y-auto [scrollbar-width:none]"
      >
        <div
          role="img"
          aria-label="Foto pasangan"
          className="h-85"
          style={{ background: fotoUtama }}
        />
        {pemutar && masihTampil && (
          <PemutarYouTube
            key={pemutar.idVideo}
            {...pemutar}
            className="relative z-10 aspect-video w-full"
          />
        )}
        <div className="flex flex-col gap-6 px-5.5 pt-7.5 pb-11 text-center">
          <p>Halo {tamu}, kami mengundangmu ke hari pernikahan kami.</p>
          <p
            className="leading-[1.15] wrap-anywhere"
            style={{
              fontFamily: tema.font,
              fontSize: tema.ukuranNama,
              color: tema.aksen,
            }}
          >
            {pasangan.wanita}
            <br />
            &amp;
            <br />
            {pasangan.pria}
          </p>
          <p>
            <strong>{tanggal.panjang}</strong>
            <br />
            Pukul 10.00, Gedung Serbaguna
            <br />
            {hitungMundur(tanggal.utc, sekarang)}
          </p>
          <div className="grid grid-cols-2 gap-2 empty:hidden">
            {galeri.map((gambar, i) => (
              <div
                key={gambar}
                role="img"
                aria-label={`Galeri, foto ${i + 1}`}
                className={
                  galeri.length === 1 ? "col-span-2 aspect-4/3" : "aspect-3/4"
                }
                style={{ background: gambar }}
              />
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="font-semibold">Bisa hadir?</p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setJawaban("Terima kasih, sampai jumpa di sana!")
                }
                className={`min-h-12 flex-1 cursor-pointer rounded font-bold ${FOKUS_TERANG}`}
                style={{ backgroundColor: tema.aksen, color: tema.gelap }}
              >
                Hadir
              </button>
              <button
                type="button"
                onClick={() => setJawaban("Terima kasih sudah memberi kabar.")}
                className={`min-h-12 flex-1 cursor-pointer rounded border-[1.5px] border-white font-bold ${FOKUS_TERANG}`}
              >
                Belum bisa
              </button>
            </div>
            <p aria-live="polite" className="min-h-6">
              {jawaban}
            </p>
          </div>
          <a
            href="#booth"
            className={`inline-flex min-h-12 items-center justify-center rounded border-[1.5px] font-bold ${FOKUS_TERANG}`}
            style={{ borderColor: tema.aksen }}
          >
            Foto di RekaBooth
          </a>
          <button
            type="button"
            onClick={onTutup}
            className={`min-h-11 cursor-pointer self-center underline underline-offset-4 ${FOKUS_TERANG}`}
          >
            Kembali ke sampul
          </button>
        </div>
      </div>

      {tema.kelopak && <Kelopak warna={tema.kelopak} />}
    </motion.div>
  );
}

export default function Demo({
  tema,
  isian,
  pasangan,
  onUbah,
  onPilih,
  foto,
  geser,
  onFoto,
  onGeser,
  lagu,
  onLagu,
  tautanLagu,
  onTautanLagu,
  idVideo,
  pemutar,
  pesanVideo,
  daftarGagal,
  terbuka,
  onBuka,
  onTutup,
}) {
  const tamu = isian.tamu.trim() || "Tamu undangan";
  const pakaiYouTube = lagu.startsWith(AWALAN_YOUTUBE);
  const tempelSendiri = lagu === AWALAN_YOUTUBE;
  const tautanSalah = tempelSendiri && tautanLagu.trim() !== "" && !idVideo;
  const peringatan = tautanSalah
    ? "Link itu bukan video YouTube. Salin dari tombol Bagikan di YouTube."
    : "";
  const kredit = MUSIK_SENDIRI.find((l) => l.id === lagu)?.kredit;
  const ubah = (nama) => (e) => onUbah(nama, e.target.value);

  return (
    <section
      id="demo"
      className={`${WADAH} grid scroll-mt-4 items-center gap-12 py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-24 lg:py-32`}
    >
      <div className="flex flex-col gap-6">
        <div>
          <h2 className={JUDUL}>Coba dengan nama dan fotomu.</h2>
          <p className="mt-3.5 max-w-[44ch] text-[17px] text-redup">
            Tidak perlu daftar. Buka undangannya untuk mendengar musik dan
            melihat isinya seperti tamu.
          </p>
        </div>

        <div className="grid gap-x-4 gap-y-4.5 sm:grid-cols-2">
          <Kolom id="demo-wanita" label="Mempelai wanita">
            <input
              id="demo-wanita"
              type="text"
              maxLength={12}
              autoComplete="off"
              value={isian.wanita}
              onChange={ubah("wanita")}
              className={KOLOM}
            />
          </Kolom>
          <Kolom id="demo-pria" label="Mempelai pria">
            <input
              id="demo-pria"
              type="text"
              maxLength={12}
              autoComplete="off"
              value={isian.pria}
              onChange={ubah("pria")}
              className={KOLOM}
            />
          </Kolom>
          <Kolom id="demo-tanggal" label="Tanggal">
            <input
              id="demo-tanggal"
              type="date"
              value={isian.tanggal}
              onChange={ubah("tanggal")}
              className={KOLOM}
            />
          </Kolom>
          <Kolom id="demo-tamu" label="Nama tamu">
            <input
              id="demo-tamu"
              type="text"
              maxLength={26}
              autoComplete="off"
              value={isian.tamu}
              onChange={ubah("tamu")}
              className={KOLOM}
            />
          </Kolom>
          <Kolom id="demo-tema" label="Tema">
            <select
              id="demo-tema"
              value={tema.id}
              onChange={(e) => onPilih(e.target.value)}
              className={KOLOM}
            >
              {TEMA.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nama}, {(t.asal ?? t.kategori).toLowerCase()}
                </option>
              ))}
            </select>
          </Kolom>
          <Kolom id="demo-lagu" label="Lagu">
            <select
              id="demo-lagu"
              value={lagu}
              onChange={(e) => onLagu(e.target.value)}
              className={KOLOM}
            >
              {MUSIK_SENDIRI.length > 0 && (
                <optgroup label="Musik tanpa video">
                  {MUSIK_SENDIRI.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.judul} ({l.gaya})
                    </option>
                  ))}
                </optgroup>
              )}
              {KELOMPOK_YOUTUBE.map((kelompok) => (
                <optgroup
                  key={kelompok.nama}
                  label={`${kelompok.nama} (YouTube)`}
                >
                  {kelompok.lagu.map((l) => (
                    <option key={l.id} value={AWALAN_YOUTUBE + l.id}>
                      {l.judul} ({l.penyanyi})
                    </option>
                  ))}
                </optgroup>
              ))}
              <optgroup label="Lagu lain">
                <option value={AWALAN_YOUTUBE}>Tempel link YouTube</option>
              </optgroup>
            </select>
          </Kolom>
          {kredit && (
            <p className="text-[15px] text-redup sm:col-span-2">
              Musik: {kredit}
            </p>
          )}
          {pakaiYouTube && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              {tempelSendiri && (
                <>
                  <label htmlFor="demo-tautan" className="font-semibold">
                    Link YouTube
                  </label>
                  <input
                    id="demo-tautan"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    placeholder="https://www.youtube.com/watch?v="
                    value={tautanLagu}
                    onChange={(e) => onTautanLagu(e.target.value)}
                    aria-invalid={tautanSalah}
                    aria-describedby="demo-tautan-info"
                    className={`${KOLOM} placeholder:text-redup`}
                  />
                </>
              )}
              <p
                id="demo-tautan-info"
                aria-live="polite"
                className={
                  peringatan
                    ? "font-semibold text-ceri"
                    : "text-[15px] text-redup"
                }
              >
                {peringatan ||
                  "Diputar dari YouTube, jadi videonya tetap terlihat dan kadang ada iklan."}
              </p>
            </div>
          )}
          {pesanVideo && (
            <GantiLagu
              key={idVideo}
              idVideo={idVideo}
              pesan={pesanVideo}
              daftarGagal={daftarGagal}
              onGanti={(id) => onLagu(AWALAN_YOUTUBE + id)}
            />
          )}
          <UnggahFoto
            foto={foto}
            geser={geser}
            onFoto={onFoto}
            onGeser={onGeser}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href="/register" className={`${TOMBOL_UTAMA} ${FOKUS}`}>
            Pakai tema ini
          </Link>
          <p className="text-redup">Bayar nanti, saat siap disebar.</p>
        </div>
      </div>

      <div
        className="flex justify-center px-3.5 py-7 text-white transition-colors duration-500 lg:py-13"
        style={{ backgroundColor: tema.gelap }}
      >
        <div
          className="relative h-160 w-80.5 max-w-full overflow-hidden rounded-[42px] border-[9px] border-[#0E0B0C]"
          style={{ backgroundColor: tema.gelap }}
        >
          <div className="flex h-full flex-col" inert={terbuka}>
            <div className="min-h-0 flex-1 overflow-hidden">
              <Sampul tema={tema.id} lubang={tema.gelap} {...pasangan} />
            </div>
            <button
              type="button"
              onClick={onBuka}
              className={`relative min-h-20 cursor-pointer px-4 pb-1.5 leading-snug -outline-offset-8 focus-visible:outline-3 focus-visible:outline-white`}
              style={{ backgroundColor: tema.gelap }}
            >
              <span className="block font-bold">Buka undangan</span>
              <span className="block text-[15px]">untuk {tamu}</span>
            </button>
          </div>

          <AnimatePresence>
            {terbuka && (
              <IsiUndangan
                key={tema.id}
                tema={tema}
                pasangan={pasangan}
                tamu={tamu}
                pemutar={pemutar}
                onTutup={onTutup}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
