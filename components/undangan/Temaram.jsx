"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { tandaSusun } from "@/lib/susun";
import { uraiTanggal } from "@/lib/tanggal";
import {
  kelompokAcara,
  tautanKalender,
  tautanPeta,
  useSalin,
  useSisaWaktu,
  useUcapan,
} from "./Bagian";
import { Pembesar } from "./GaleriSeulanga";
import { potongan } from "./Penuh";
import { Temaram as Gambar } from "./SampulPenuh";
import gaya from "./Temaram.module.css";
import TombolBuka, { KepadaTamu } from "./TombolBuka";
import Susun, { useJudul } from "./Susun";
import AyatArab, { pakaiArti } from "./AyatArab";
import NamaLengkap from "./NamaLengkap";

// Sampul satu layar. Saat dibuka, tulisannya pergi dan lampunya menyala: foto
// yang sama sudah menunggu di bawahnya dengan cahaya penuh.
export function SampulTemaram({ tema, data, tamu, terbuka, onBuka }) {
  const foto = tema.fotoSampul?.[0] ?? tema.fotoContoh?.[0];
  return (
    <AnimatePresence initial={false}>
      {!terbuka && (
        <motion.div
          key="sampul"
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-x-0 top-0 z-30 h-dvh overflow-clip"
        >
          <Gambar
            hidup
            a={data.wanita.panggilan}
            b={data.pria.panggilan}
            tanggal={uraiTanggal(data.tanggal).panjang}
            foto={foto}
          />
          <div className={`${gaya.tamu} text-white`}>
            <KepadaTamu tamu={tamu} />
            <TombolBuka onClick={onBuka} className={FOKUS_TERANG} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Foto menempel di belakang dan berganti pelan mengikuti bagian yang dibaca.
// Bagian yang banyak tulisannya memakai foto redup tanpa warna.
function Latar({ foto, aktif, terang }) {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 -mb-[100lvh] h-lvh overflow-clip"
    >
      {foto.map((gambar, i) => (
        <div
          key={i}
          className={`${gaya.foto} ${i === aktif ? gaya.aktif : ""}`}
          style={{ background: gambar }}
        />
      ))}
      <div className={`${gaya.gelap} ${terang ? gaya.nyala : ""}`} />
      <div className={gaya.kaki} />
    </div>
  );
}

const masuk = (jeda = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.4 },
  transition: { duration: 1.2, delay: jeda, ease: [0.2, 0.7, 0.2, 1] },
});

// Tulisan besar yang tersingkap seperti kena cahaya dari kiri ke kanan
function Nama({ sebagai: Isi = "h2", className = "", children }) {
  const tulisan = useJudul(children);
  return (
    <motion.div
      initial="gelap"
      whileInView="terang"
      viewport={{ once: true, amount: 0.5 }}
    >
      <motion.div
        className={gaya.sinar}
        variants={{
          gelap: { maskPosition: "100% 0", WebkitMaskPosition: "100% 0" },
          terang: { maskPosition: "0% 0", WebkitMaskPosition: "0% 0" },
        }}
        transition={{ duration: 2.2, ease: [0.4, 0, 0.3, 1] }}
      >
        <Isi className={`${gaya.besar} text-balance ${className}`}>
          {tulisan}
        </Isi>
      </motion.div>
    </motion.div>
  );
}

function Layar({ latar, terang, className = "", children, ...lain }) {
  return (
    <section
      data-latar={latar}
      data-terang={terang ? "" : undefined}
      className={`relative flex min-h-svh flex-col px-7 ${className}`}
      {...lain}
    >
      {children}
    </section>
  );
}

const TOMBOL = `inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[3px] border border-white/70 px-5 font-semibold transition-colors hover:bg-white/15 active:bg-white/25 ${FOKUS_TERANG}`;

function Orang({ orang, latar }) {
  return (
    <Layar
      latar={latar}
      terang
      aria-label={orang.lengkap}
      className="justify-end pb-28"
    >
      <Nama className="text-[46px]">
        <NamaLengkap nama={orang.lengkap} />
      </Nama>
      <motion.p {...masuk(0.5)} className="mt-4 max-w-[28ch] text-lg">
        {orang.keluarga}
      </motion.p>
      {orang.instagram && (
        <motion.a
          {...masuk(0.7)}
          href={`https://www.instagram.com/${orang.instagram}/`}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-1 inline-flex min-h-11 items-center self-start font-semibold ${FOKUS_TERANG}`}
        >
          @{orang.instagram}
        </motion.a>
      )}
    </Layar>
  );
}

function Hitung({ data, latar }) {
  const [[, hari], [, jam], [, menit], [, detik]] = useSisaWaktu(data);
  const tiba = !hari && !jam && !menit && !detik;
  return (
    <Layar
      latar={latar}
      aria-label="Hitung mundur"
      className="justify-center py-24"
    >
      {tiba ? (
        <Nama className="text-[58px]">Hari ini harinya</Nama>
      ) : (
        <motion.div {...masuk()} role="timer">
          <p className="flex items-end gap-3">
            <span className={`${gaya.besar} text-[136px] tabular-nums`}>
              {hari}
            </span>
            <span className={`${gaya.besar} pb-4 text-[30px]`}>hari lagi</span>
          </p>
          <p className="mt-6 text-xl tabular-nums">
            {jam} jam {menit} menit {detik} detik
          </p>
        </motion.div>
      )}
      <motion.p {...masuk(0.3)} className="mt-2 text-xl">
        {uraiTanggal(data.tanggal).panjang}
      </motion.p>
    </Layar>
  );
}

const namaAcara = (nama) => (/^akad$/i.test(nama.trim()) ? "Akad Nikah" : nama);

function Acara({ data, latar }) {
  return (
    <Layar
      latar={latar}
      aria-label="Waktu dan tempat acara"
      className="justify-center gap-20 py-28"
    >
      {kelompokAcara(data).map((k) => (
        <div key={k.kunci}>
          {k.acara.map((a, i) => (
            <div key={i} className={i ? "mt-8" : ""}>
              <Nama className="text-[46px]">{namaAcara(a.nama)}</Nama>
              <motion.p {...masuk(0.3)} className="mt-3 text-lg">
                {uraiTanggal(k.tanggal).panjang}
                <br />
                {a.mulai} {a.selesai ? `sampai ${a.selesai}` : ""}{" "}
                {data.zona ?? "WIB"}
              </motion.p>
            </div>
          ))}
          <motion.div {...masuk(0.3)}>
            <p className="mt-6 max-w-[30ch]">
              <strong className="block text-lg">{k.tempat.nama}</strong>
              {k.tempat.alamat}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={tautanPeta(k.tempat)}
                target="_blank"
                rel="noopener noreferrer"
                className={TOMBOL}
              >
                Buka peta
              </a>
              <a
                href={tautanKalender(data, k)}
                target="_blank"
                rel="noopener noreferrer"
                className={TOMBOL}
              >
                Simpan tanggal
              </a>
            </div>
          </motion.div>
        </div>
      ))}
    </Layar>
  );
}

function Kisah({ data, latar }) {
  if (!data.cerita.length) return null;
  return (
    <Layar latar={latar} aria-label="Cerita kami" className="py-28">
      <Nama className="text-[46px]">Cerita kami</Nama>
      <ol className="mt-14 flex flex-col gap-16">
        {data.cerita.map((c, i) => (
          <motion.li key={i} {...masuk()}>
            <p className="text-lg tabular-nums">{c.waktu}</p>
            <h3 className={`${gaya.besar} mt-1 text-[29px]`}>{c.judul}</h3>
            <p className="mt-3 max-w-[36ch] whitespace-pre-line">{c.isi}</p>
          </motion.li>
        ))}
      </ol>
    </Layar>
  );
}

// Satu foto hampir selebar layar, digeser ke samping seperti rol film
function Rol({ foto, latar }) {
  const [buka, setBuka] = useState(null);
  const [kini, setKini] = useState(0);
  return (
    <section
      data-latar={latar}
      aria-label="Galeri foto"
      className="relative flex min-h-svh flex-col justify-center py-20"
    >
      <ul
        onScroll={(e) => {
          const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
          const jalan = scrollLeft / Math.max(1, scrollWidth - clientWidth);
          setKini(Math.round(jalan * (foto.length - 1)));
        }}
        className="flex snap-x snap-mandatory scroll-px-7 gap-3 overflow-x-auto px-7 [scrollbar-width:none]"
      >
        {foto.map((gambar, i) => (
          <li
            key={i}
            className="aspect-3/4 w-[78%] shrink-0 snap-start overflow-clip"
          >
            <button
              type="button"
              aria-label={`Perbesar foto ${i + 1}`}
              onClick={() => setBuka(i)}
              className="block size-full cursor-pointer -outline-offset-4 transition-transform duration-700 focus-visible:outline-3 focus-visible:outline-white active:scale-[1.03]"
              style={{ background: gambar }}
            />
          </li>
        ))}
      </ul>
      <p aria-hidden="true" className="mt-4 px-7 text-lg tabular-nums">
        {kini + 1} / {foto.length}
      </p>
      <AnimatePresence>
        {buka !== null && (
          <Pembesar
            foto={foto}
            nomor={buka}
            onPindah={setBuka}
            onTutup={() => setBuka(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

const ISIAN =
  "min-h-12 w-full rounded-none border-0 border-b border-white/60 bg-transparent py-2.5 text-lg text-white placeholder:text-white/75 focus:border-b-2 focus:border-white focus:outline-none";
const AWAL = 5;

function Buku({ data, slug, latar }) {
  const { daftar, status, mengirim, kirim } = useUcapan(data, slug);
  const [banyak, setBanyak] = useState(AWAL);
  const isi = daftar.filter((u) => u.pesan);
  return (
    <Layar latar={latar} aria-label="Ucapan dan kehadiran" className="py-28">
      <Nama className="text-[46px]">Kamu datang, kan?</Nama>
      <form onSubmit={kirim} className="mt-10 flex flex-col gap-5">
        <label>
          <span className="sr-only">Nama</span>
          <input
            name="nama"
            required
            maxLength={40}
            autoComplete="name"
            placeholder="Nama kamu"
            className={ISIAN}
          />
        </label>
        <fieldset>
          <legend className="sr-only">Kehadiran</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ["ya", "Hadir"],
              ["tidak", "Belum bisa"],
            ].map(([nilai, label]) => (
              <label
                key={nilai}
                className="flex min-h-12 cursor-pointer items-center justify-center rounded-[3px] border border-white/60 font-semibold transition-colors has-checked:border-white has-checked:bg-white has-checked:text-[color:var(--w-171412,#171412)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
              >
                <input
                  type="radio"
                  name="hadir"
                  value={nilai}
                  defaultChecked={nilai === "ya"}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          <span className="sr-only">Ucapan dan doa</span>
          <textarea
            name="pesan"
            rows={2}
            maxLength={300}
            placeholder="Tulis ucapan dan doa"
            className={`block resize-none ${ISIAN}`}
          />
        </label>
        <button
          type="submit"
          disabled={mengirim}
          className={`min-h-13 cursor-pointer rounded-[3px] bg-white text-lg font-bold text-[color:var(--w-171412,#171412)] active:scale-[0.99] disabled:opacity-60 ${FOKUS_TERANG}`}
        >
          {mengirim ? "Mengirim" : "Kirim"}
        </button>
        <p aria-live="polite" className="font-semibold empty:hidden">
          {status}
        </p>
        {!slug && (
          <p className="text-[15px]">
            Ini demo, jadi jawabanmu tidak disimpan.
          </p>
        )}
      </form>
      {isi.length > 0 && (
        <ul className="mt-14 flex flex-col gap-7">
          {isi.slice(0, banyak).map((u, i) => (
            <li key={isi.length - i} className="wrap-anywhere">
              <p className="text-lg leading-snug">{u.pesan}</p>
              <p className="mt-1 text-[15px] text-white/80">{u.nama}</p>
            </li>
          ))}
        </ul>
      )}
      {isi.length > AWAL && (
        <button
          type="button"
          onClick={() => setBanyak(banyak < isi.length ? banyak + 10 : AWAL)}
          className={`mt-8 self-start ${TOMBOL}`}
        >
          {banyak < isi.length ? "Baca selengkapnya" : "Sembunyikan"}
        </button>
      )}
    </Layar>
  );
}

function Hadiah({ data, latar }) {
  const { status, salin } = useSalin();
  const daftar = data.amplop ?? [];
  if (!daftar.length) return null;
  return (
    <Layar
      latar={latar}
      aria-label="Kirim hadiah"
      className="justify-center py-28"
    >
      <Nama className="text-[46px]">Tanda kasih</Nama>
      <motion.p {...masuk(0.3)} className="mt-4 max-w-[32ch] text-lg">
        Doa restumu sudah cukup. Kalau ingin mengirim hadiah, bisa lewat sini.
      </motion.p>
      <ul className="mt-10 flex flex-col gap-9">
        {daftar.map((a, i) => (
          <motion.li key={i} {...masuk()}>
            <p className="font-semibold">{a.bank || "QRIS"}</p>
            {a.gambar ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.gambar}
                  alt={`Kode ${a.bank || "QRIS"} ${a.nama}`}
                  className="mt-3 w-full max-w-64 bg-white p-3"
                />
                {a.nama && <p className="mt-2">atas nama {a.nama}</p>}
                <a
                  href={`${a.gambar}?download=qris.jpg`}
                  className={`mt-3 ${TOMBOL}`}
                >
                  Simpan gambarnya
                </a>
              </>
            ) : (
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[25px] leading-tight font-semibold tabular-nums wrap-anywhere">
                    {a.nomor}
                  </p>
                  {a.nama && <p>atas nama {a.nama}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => salin(a)}
                  aria-label={`Salin nomor ${a.bank}`}
                  className={`shrink-0 ${TOMBOL}`}
                >
                  Salin
                </button>
              </div>
            )}
          </motion.li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-6 font-semibold empty:hidden">
        {status}
      </p>
    </Layar>
  );
}

// Bagian kecil di antara yang besar, hanya tampil kalau diisi
const Kecil = ({ latar, children }) => (
  <div data-latar={latar} className="relative py-14">
    {children}
  </div>
);

function bagianKecil({ data, booth, titipSuara }) {
  const { catatan, warna = [] } = data.busana ?? {};
  const kecil = "text-[34px]";
  return {
    suara: titipSuara && (
      <div className="[&_section]:px-7 [&_section]:py-0">{titipSuara}</div>
    ),
    booth: booth && (
      <section className="px-7">
        <Nama className={kecil}>Foto bareng yuk</Nama>
        <p className="mt-3 max-w-[32ch]">
          Bergaya di RekaBooth dari HP kamu. Fotonya langsung sampai ke kami.
        </p>
        <a href={booth} className={`mt-5 ${TOMBOL}`}>
          Buka RekaBooth
        </a>
      </section>
    ),
    busana: (catatan || warna.length > 0) && (
      <section className="px-7">
        <Nama className={kecil}>Warna busana</Nama>
        {catatan && <p className="mt-3 max-w-[32ch]">{catatan}</p>}
        {warna.length > 0 && (
          <ul className="mt-5 flex h-20" aria-label="Pilihan warna">
            {warna.map((w, i) => (
              <li
                key={i}
                aria-label={`Warna ${i + 1}`}
                className="flex-1"
                style={{ backgroundColor: w }}
              />
            ))}
          </ul>
        )}
      </section>
    ),
    siaran: data.siaran && (
      <section className="px-7">
        <Nama className={kecil}>Belum bisa datang?</Nama>
        <p className="mt-3 max-w-[32ch]">
          Ikuti acaranya dari rumah lewat siaran langsung.
        </p>
        <a
          href={data.siaran}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-5 ${TOMBOL}`}
        >
          Buka siaran
        </a>
      </section>
    ),
    turut: data.turut?.length > 0 && (
      <section className="px-7">
        <Nama className={kecil}>Turut mengundang</Nama>
        <ul className="mt-4 flex flex-col gap-1.5 text-lg">
          {data.turut.map((nama, i) => (
            <li key={i}>{nama}</li>
          ))}
        </ul>
      </section>
    ),
  };
}

// Dipakai tema dengan susunan "temaram": satu foto redup memenuhi layar di tiap
// bagian, tulisannya sedikit, dan tidak ada hiasan
export default function Temaram({
  tema,
  data,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  const ref = useRef(null);
  const [kini, setKini] = useState({ latar: 0, terang: true });
  const { wanita, pria, kutipan, susun = {} } = data;
  const tanda = tandaSusun(susun);
  const galeri = tema.galeri;
  const foto = [
    tema.foto,
    tema.mempelai[0] ?? potongan(tema.foto, 80, 10, 165),
    tema.mempelai[1] ?? potongan(tema.foto, 26, 2, 165),
    ...(galeri.length ? galeri : [potongan(tema.foto, 50, 90, 190)]).slice(
      0,
      5,
    ),
  ];
  // Foto ke-n dari galeri. Kalau galerinya sedikit, dipakai bergantian.
  const dari = (n) => 3 + (n % (foto.length - 3));

  useEffect(() => {
    const amati = new IntersectionObserver(
      (isi) => {
        const el = isi.find((x) => x.isIntersecting)?.target;
        if (el)
          setKini({
            latar: Number(el.dataset.latar),
            terang: "terang" in el.dataset,
          });
      },
      { rootMargin: "-55% 0px -45% 0px" },
    );
    ref.current
      .querySelectorAll("[data-latar]")
      .forEach((el) => amati.observe(el));
    return () => amati.disconnect();
  }, [tanda]);

  return (
    <div ref={ref} className="relative leading-normal text-white">
      <Latar foto={foto} aktif={kini.latar} terang={kini.terang} />
      <Layar latar={0} terang className="justify-end pb-28">
        <Nama sebagai="h1" className="text-[clamp(50px,15vw,64px)]">
          {wanita.panggilan}
          <br />
          &amp; {pria.panggilan}
        </Nama>
        <motion.p {...masuk(0.8)} className="mt-4 text-lg">
          {uraiTanggal(data.tanggal).panjang}
        </motion.p>
        {(susun.salam || susun.pembuka) && (
          <motion.p
            {...masuk(1)}
            className="mt-5 max-w-[32ch] whitespace-pre-line"
          >
            {[susun.salam, susun.pembuka].filter(Boolean).join("\n")}
          </motion.p>
        )}
      </Layar>
      {pemutar && <div className="relative">{pemutar}</div>}
      <Susun
        tema={tema}
        data={data}
        isi={{
          kutipan: kutipan?.teks && (
            <Layar latar={dari(0)} className="justify-center py-24">
              <blockquote>
                <AyatArab k={kutipan} className="pr-8" />
                {pakaiArti(kutipan) && (
                  <Nama sebagai="p" className="text-[31px] leading-[1.3]!">
                    {kutipan.teks}
                  </Nama>
                )}
                {kutipan.sumber && (
                  <motion.footer {...masuk(0.6)} className="mt-6 text-lg">
                    {kutipan.sumber}
                  </motion.footer>
                )}
              </blockquote>
            </Layar>
          ),
          mempelai: (
            <>
              <Orang orang={wanita} latar={1} />
              <Orang orang={pria} latar={2} />
            </>
          ),
          mundur: <Hitung data={data} latar={dari(1)} />,
          acara: <Acara data={data} latar={dari(2)} />,
          cerita: <Kisah data={data} latar={dari(3)} />,
          galeri: <Rol foto={[tema.foto, ...galeri]} latar={dari(3)} />,
          ucapan: <Buku data={data} slug={slug} latar={dari(4)} />,
          hadiah: <Hadiah data={data} latar={dari(0)} />,
          ...Object.fromEntries(
            Object.entries(bagianKecil({ data, booth, titipSuara })).map(
              ([id, isi]) => [id, isi && <Kecil latar={dari(1)}>{isi}</Kecil>],
            ),
          ),
        }}
      />
      <Layar latar={0} terang className="justify-end pb-28">
        <motion.p
          {...masuk()}
          className="max-w-[30ch] text-lg whitespace-pre-line"
        >
          {susun.penutup ??
            "Terima kasih sudah jadi bagian dari cerita kami. Sampai bertemu di hari itu."}
        </motion.p>
        <div className="mt-4">
          <Nama className="text-[clamp(50px,15vw,64px)]">
            {wanita.panggilan}
            <br />
            &amp; {pria.panggilan}
          </Nama>
        </div>
        <Link
          href="/"
          target="_top"
          className={`mt-8 inline-flex min-h-11 items-center self-start text-[15px] ${FOKUS_TERANG}`}
        >
          Dibuat dengan Reka
        </Link>
      </Layar>
    </div>
  );
}
