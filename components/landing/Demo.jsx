"use client";

import { rapikanNama } from "@/lib/nama";
import { Check, LayoutGrid, PencilLine } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import { AWALAN_YOUTUBE, PAKAI_YOUTUBE } from "@/lib/youtube";
import { useKata } from "@/lib/bahasa";
import SimpanDraf from "@/components/coba/SimpanDraf";
import TombolBuka from "@/components/undangan/TombolBuka";
import { hitungMundur, uraiTanggal } from "@/lib/tanggal";
import GantiLagu from "./GantiLagu";
import Kelopak from "./Kelopak";
import PemutarYouTube from "./PemutarYouTube";
import PilihTema from "./PilihTema";
import Sampul from "./Sampul";
import UnggahFoto from "./UnggahFoto";
import {
  TAUTAN_TERANG,
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TAUTAN,
  TOMBOL_GARIS,
  WADAH,
} from "./gaya";
import { sapaNama } from "./sapaan";
import Ringkas from "./Ringkas";

const KOLOM = `min-h-13 w-full rounded max-lg:rounded-xl border-[1.5px] border-tepi bg-white px-4 text-lg text-tinta ${FOKUS}`;

// laptop: isian pelengkap, tidak ditampilkan di HP supaya halamannya pendek
function Kolom({ id, label, lebar, laptop, tutor, children }) {
  return (
    <div
      data-tutor={tutor}
      className={`flex min-w-0 flex-col gap-1.5 ${lebar ? "sm:col-span-2" : ""} ${laptop ? "max-sm:hidden" : ""}`}
    >
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

function IsiUndangan({ tema, pasangan, tamu, pemutar, onTutup }) {
  const kata = useKata();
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
        aria-label={kata("Isi undangan", "Invitation")}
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
                  galeri.length % 2 && i === galeri.length - 1
                    ? "col-span-2 aspect-4/3"
                    : "aspect-3/4"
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
            className={`inline-flex min-h-12 items-center justify-center rounded border-[1.5px] px-5 font-bold ${FOKUS_TERANG}`}
            style={{ borderColor: tema.aksen }}
          >
            Foto di RekaBooth
          </a>
          <button
            type="button"
            onClick={onTutup}
            className={`self-center ${TAUTAN_TERANG} ${FOKUS_TERANG}`}
          >
            {kata("Kembali ke sampul", "Back to cover")}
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
  tersimpan,
  bawa,
}) {
  const kata = useKata();
  const router = useRouter();
  const tamu = isian.tamu.trim() || kata("Tamu undangan", "Dear guest");
  const pakaiYouTube = lagu.startsWith(AWALAN_YOUTUBE);
  const tempelSendiri = lagu === AWALAN_YOUTUBE;
  const tautanSalah = tempelSendiri && tautanLagu.trim() !== "" && !idVideo;
  const peringatan = tautanSalah
    ? "Link itu bukan video YouTube. Salin dari tombol Bagikan di YouTube."
    : "";
  const katalog = useKatalog();
  const kelompokLagu = [...new Set(katalog.lagu.map((l) => l.kelompok))].map(
    (nama) => [nama, katalog.lagu.filter((l) => l.kelompok === nama)],
  );
  const ubah = (nama) => (e) => onUbah(nama, e.target.value);

  return (
    <section id="demo" className={`${WADAH} py-18 lg:py-28`}>
      <div>
        <h2 className={JUDUL}>
          {sapaNama(
            isian,
            { wanita: "Naya", pria: "Raka" },
            kata(
              "Kalau namamu yang tertulis di sini?",
              "What if it had your names?",
            ),
            kata.en,
          )}
        </h2>
        <p className="mt-4 max-w-[60ch] text-lg text-pretty text-redup">
          <Ringkas
            hp={kata(
              "Isi sekali, langsung terpasang di semua tema.",
              "Type once, see it on every theme.",
            )}
          >
            {kata(
              "Isi sekali, langsung terpasang di semua tema. Tidak perlu daftar, drafnya tersimpan di perangkatmu.",
              "Type once and it shows on every theme. No sign-up needed, your draft stays on your device.",
            )}
          </Ringkas>
        </p>
      </div>
      <PilihTema
        daftar={katalog.tema.filter((t) => t.siap)}
        dipilih={tema.id}
        pasangan={pasangan}
        onPilih={onPilih}
      />
      <div className="mt-4 grid sm:mt-10 grid-cols-1 items-start gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4">
            <Kolom
              tutor="nama"
              id="demo-wanita"
              label={kata("Panggilan wanita", "Bride's name")}
            >
              <input
                id="demo-wanita"
                type="text"
                maxLength={20}
                aria-describedby="demo-panggilan"
                placeholder={kata("Alfina", "Emma")}
                autoComplete="off"
                value={isian.wanita}
                onChange={ubah("wanita")}
                onBlur={rapikanNama(ubah("wanita"))}
                className={KOLOM}
              />
            </Kolom>
            <Kolom
              tutor="nama"
              id="demo-pria"
              label={kata("Panggilan pria", "Groom's name")}
            >
              <input
                id="demo-pria"
                type="text"
                maxLength={20}
                aria-describedby="demo-panggilan"
                placeholder={kata("Arif", "James")}
                autoComplete="off"
                value={isian.pria}
                onChange={ubah("pria")}
                onBlur={rapikanNama(ubah("pria"))}
                className={KOLOM}
              />
            </Kolom>
            <p
              id="demo-panggilan"
              className="col-span-2 -mt-2.5 text-sm text-redup"
            >
              {kata(
                "Cukup nama panggilan. Nama lengkap diisi nanti.",
                "First names or nicknames. Full names come later.",
              )}
            </p>
            <Kolom id="demo-tanggal" label={kata("Tanggal", "Date")} laptop>
              <input
                id="demo-tanggal"
                type="date"
                value={isian.tanggal}
                onChange={ubah("tanggal")}
                className={KOLOM}
              />
            </Kolom>
            <Kolom
              id="demo-tamu"
              label={kata("Nama tamu", "Guest name")}
              laptop
            >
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
            <Kolom id="demo-lagu" label={kata("Lagu", "Song")} laptop lebar>
              <select
                id="demo-lagu"
                value={lagu}
                onChange={(e) => onLagu(e.target.value)}
                className={KOLOM}
              >
                {kelompokLagu.map(([nama, daftar]) => (
                  <optgroup key={nama} label={nama}>
                    {daftar.map((l) => (
                      <option key={l.id} value={l.nilai}>
                        {l.judul}
                        {l.keterangan && ` (${l.keterangan})`}
                      </option>
                    ))}
                  </optgroup>
                ))}
                {PAKAI_YOUTUBE && (
                  <optgroup label="Lagu lain">
                    <option value={AWALAN_YOUTUBE}>Tempel link YouTube</option>
                  </optgroup>
                )}
              </select>
            </Kolom>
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
                      : "text-sm text-redup"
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
                onGanti={onLagu}
              />
            )}
            <div className="col-span-2">
              <UnggahFoto
                foto={foto}
                geser={geser}
                onFoto={onFoto}
                onGeser={onGeser}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <SimpanDraf
              tutor="simpan"
              daftar={katalog.tema}
              isian={pasangan}
              simpan={bawa}
              onKosong={() => document.getElementById("demo-wanita")?.focus()}
              onJelajah={() => router.push("/tema")}
              className="max-sm:w-full"
            />
            <Link
              href={`/register?lanjut=${encodeURIComponent(`/user/buat?tema=${tema.id}`)}`}
              onClick={bawa}
              data-tutor="pesan"
              className={`${TOMBOL_GARIS} max-sm:w-full ${FOKUS}`}
            >
              {kata("Pesan tema ini", "Order this theme")}
            </Link>
            <Link
              href={`/coba?tema=${tema.id}&cara=lengkap`}
              onClick={bawa}
              className={`${TAUTAN} ${FOKUS}`}
            >
              <PencilLine aria-hidden="true" size={18} />
              {kata("Isi lebih lengkap", "Fill in everything")}
            </Link>
            {tersimpan ? (
              <div
                role="status"
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-hijau-muda px-4 py-3.5 text-hijau-gelap lg:rounded"
              >
                <p className="flex min-w-0 flex-1 basis-52 gap-2.5">
                  <Check
                    aria-hidden="true"
                    size={20}
                    strokeWidth={3}
                    className="mt-0.5 shrink-0 text-hijau"
                  />
                  {kata(
                    "Draf tersimpan, dan dipakai di semua tema.",
                    "Draft saved, and used on every theme.",
                  )}
                </p>
                <Link
                  href="/tema"
                  onClick={bawa}
                  className={`max-sm:w-full ${TAUTAN} ${FOKUS}`}
                >
                  <LayoutGrid aria-hidden="true" size={18} />
                  {kata("Bandingkan semua tema", "Compare all themes")}
                </Link>
              </div>
            ) : (
              <p className="text-redup">
                {kata(
                  "Bayar nanti, saat siap disebar.",
                  "Pay later, when you are ready to share.",
                )}
              </p>
            )}
          </div>
        </div>

        {/* Di HP nama barunya sudah terlihat di deretan sampul di atas */}
        <div
          className="flex justify-center px-3.5 py-7 max-sm:hidden text-white transition-colors duration-500 lg:py-8"
          style={{ backgroundColor: tema.gelap }}
        >
          <div
            className="relative h-160 w-80.5 max-w-full overflow-hidden rounded-[42px] border-[9px] border-[#0E0B0C]"
            style={{ backgroundColor: tema.gelap }}
          >
            <div className="flex h-full flex-col" inert={terbuka}>
              <div className="min-h-0 flex-1 overflow-hidden">
                <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
              </div>
              <button
                type="button"
                onClick={onBuka}
                className="group relative cursor-pointer px-4 pt-2 pb-4 leading-snug -outline-offset-8 focus-visible:outline-3 focus-visible:outline-white"
                style={{ backgroundColor: tema.gelap }}
              >
                <span className="block text-sm">
                  {kata("Kepada Yth.", "Dear")}{" "}
                  <b style={{ color: tema.aksen }}>{tamu}</b>
                </span>
                <TombolBuka
                  sebagai="span"
                  teks={kata("Buka undangan", "Open invitation")}
                  className="mt-2 min-h-10! px-5! text-[15px]! group-hover:bg-current/15"
                  style={{ color: tema.aksen }}
                />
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
      </div>
    </section>
  );
}
