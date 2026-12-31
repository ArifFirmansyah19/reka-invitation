"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import gaya from "./Rumoh.module.css";
import { useJudul } from "./Susun";

// Susunan yang dipakai bergantian. Tinggi fotonya berbeda-beda, tapi tiap
// susunan selalu penuh sampai tepi, jadi tidak ada celah kosong. Angkanya:
// kolom mulai / lebar, baris mulai / tinggi, dan tinggi satu baris (cqw).
const POLA = ["lebar", "besarkiri", "silang", "besarkanan", "lima"];
const SUSUNAN = {
  lebar: { baris: 72, isi: ["1 / span 6 / 1 / span 1"] },
  dua: {
    baris: 78,
    isi: ["1 / span 3 / 1 / span 1", "4 / span 3 / 1 / span 1"],
  },
  besarkiri: {
    baris: 43,
    isi: [
      "1 / span 4 / 1 / span 2",
      "5 / span 2 / 1 / span 1",
      "5 / span 2 / 2 / span 1",
    ],
  },
  besarkanan: {
    baris: 43,
    isi: [
      "1 / span 2 / 1 / span 1",
      "3 / span 4 / 1 / span 2",
      "1 / span 2 / 2 / span 1",
    ],
  },
  silang: {
    baris: 23,
    isi: [
      "1 / span 3 / 1 / span 3",
      "4 / span 3 / 1 / span 2",
      "4 / span 3 / 3 / span 3",
      "1 / span 3 / 4 / span 2",
    ],
  },
  lima: {
    baris: 20,
    isi: [
      "1 / span 2 / 1 / span 3",
      "3 / span 2 / 1 / span 5",
      "5 / span 2 / 1 / span 2",
      "1 / span 2 / 4 / span 2",
      "5 / span 2 / 3 / span 3",
    ],
  },
};
const SISA = [null, "lebar", "dua", "besarkiri", "silang"];
const AWAL = 12;

function bagi(foto) {
  const baris = [];
  for (let i = 0, n = 0; i < foto.length; n++) {
    const sisa = foto.length - i;
    let pola = POLA[n % POLA.length];
    if (SUSUNAN[pola].isi.length > sisa) pola = SISA[sisa];
    const banyak = SUSUNAN[pola].isi.length;
    baris.push({ pola, mulai: i, isi: foto.slice(i, i + banyak) });
    i += banyak;
  }
  return baris;
}

function Foto({ gambar, nomor, letak, urutan, onBuka }) {
  return (
    <motion.button
      type="button"
      aria-label={`Perbesar foto ${nomor + 1}`}
      onClick={onBuka}
      className={`group relative cursor-pointer hover:z-10 ${FOKUS_TERANG}`}
      style={{ gridColumn: letak[0], gridRow: letak[1] }}
      initial={{ opacity: 0, y: 34, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 1.2,
        delay: urutan * 0.16,
        ease: [0.2, 0.8, 0.2, 1],
      }}
    >
      {/* Disentuh atau dilewati kursor: fotonya mendekat dan bertepi emas */}
      <span className="absolute inset-0 overflow-clip rounded-[3px] transition-[scale,box-shadow] duration-500 ease-out group-hover:scale-[1.025] group-hover:shadow-[0_10px_30px_rgb(0_0_0/0.6)] group-active:scale-[0.98] group-active:duration-150">
        <span className="absolute inset-0 transition-[scale,filter] duration-700 ease-out group-hover:scale-110 group-hover:brightness-110 group-active:scale-105 group-active:brightness-110">
          <span
            className={`absolute inset-0 ${gaya.hirup}`}
            style={{ background: gambar, animationDelay: `${-nomor * 2.3}s` }}
          />
        </span>
        <span className="absolute inset-0 rounded-[3px] border-2 border-[color:var(--w-e6cb95,#E6CB95)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-active:opacity-100" />
      </span>
    </motion.button>
  );
}

// Foto unggahan tampil utuh. Foto contoh yang dipotong tampil sesuai potongannya.
function FotoBesar({ gambar, nomor }) {
  const alamat = /^url\("(.+?)"\).*\/ cover$/.exec(gambar)?.[1];
  return alamat ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={alamat}
      alt={`Foto ${nomor + 1}`}
      draggable={false}
      className="max-h-[78dvh] max-w-[94vw] rounded-[3px] object-contain"
    />
  ) : (
    <div
      role="img"
      aria-label={`Foto ${nomor + 1}`}
      className="aspect-3/4 w-[min(94vw,58dvh)] rounded-[3px]"
      style={{ background: gambar }}
    />
  );
}

export function Pembesar({ foto, nomor, onPindah, onTutup }) {
  const tutup = useRef(null);
  const [arah, setArah] = useState(1);
  const geser = (langkah) => {
    setArah(langkah);
    onPindah((nomor + langkah + foto.length) % foto.length);
  };

  useEffect(() => {
    const semula = document.activeElement;
    const gulir = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    tutup.current?.focus();
    return () => {
      document.documentElement.style.overflow = gulir;
      semula?.focus?.({ preventScroll: true });
    };
  }, []);

  const tombol = `grid size-12 cursor-pointer place-items-center rounded-full bg-[color:var(--w-f6e3b4,#F6E3B4)]/12 text-[color:var(--w-f6e3b4,#F6E3B4)] ${FOKUS_TERANG}`;
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Foto diperbesar"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-clip bg-[color:var(--w-0f0806,#0F0806)]/96"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={(e) => e.target === e.currentTarget && onTutup()}
      onKeyDown={(e) => {
        if (e.key === "Escape") onTutup();
        if (e.key === "ArrowRight") geser(1);
        if (e.key === "ArrowLeft") geser(-1);
        if (e.key === "Tab") {
          const isi = [...e.currentTarget.querySelectorAll("button")];
          const kini = isi.indexOf(document.activeElement);
          e.preventDefault();
          isi.at((kini + (e.shiftKey ? -1 : 1)) % isi.length)?.focus();
        }
      }}
    >
      <button
        ref={tutup}
        type="button"
        aria-label="Tutup"
        onClick={onTutup}
        className={`absolute top-4 right-4 z-10 ${tombol}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-5"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M4 4l12 12M16 4L4 16" />
        </svg>
      </button>
      <AnimatePresence mode="popLayout" initial={false} custom={arah}>
        <motion.div
          key={nomor}
          custom={arah}
          variants={{
            dari: (a) => ({ x: a * 120, opacity: 0 }),
            kini: { x: 0, opacity: 1 },
            ke: (a) => ({ x: a * -120, opacity: 0 }),
          }}
          initial="dari"
          animate="kini"
          exit="ke"
          transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          drag={foto.length > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.6}
          onDragEnd={(_, { offset, velocity }) => {
            if (Math.abs(offset.x) > 70 || Math.abs(velocity.x) > 500)
              geser(offset.x < 0 ? 1 : -1);
          }}
        >
          <FotoBesar gambar={foto[nomor]} nomor={nomor} />
        </motion.div>
      </AnimatePresence>
      {foto.length > 1 && (
        <div className="absolute bottom-6 flex items-center gap-5 text-[color:var(--w-f6e3b4,#F6E3B4)]">
          {[-1, 1].map((langkah) => (
            <button
              key={langkah}
              type="button"
              aria-label={langkah < 0 ? "Foto sebelumnya" : "Foto berikutnya"}
              onClick={() => geser(langkah)}
              className={`${tombol} ${langkah > 0 ? "order-3" : ""}`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d={langkah < 0 ? "M12.5 4l-6 6 6 6" : "M7.5 4l6 6-6 6"} />
              </svg>
            </button>
          ))}
          <p className="order-2 min-w-16 text-center font-semibold tabular-nums">
            {nomor + 1} dari {foto.length}
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default function GaleriSeulanga({ tema }) {
  const judul = useJudul("Our Gallery");
  const foto = tema.galeri.length ? tema.galeri : [tema.foto];
  const [buka, setBuka] = useState(null);
  const [semua, setSemua] = useState(false);
  const tampil = semua ? foto : foto.slice(0, AWAL);
  return (
    <section
      aria-label="Galeri foto"
      className={`relative px-3 pt-4 pb-10 ${gaya.hidup}`}
    >
      <h2
        className="text-center text-[48px] leading-none"
        style={{ fontFamily: tema.font, color: tema.aksen }}
      >
        {judul}
      </h2>
      <div className="@container mt-6 flex flex-col gap-2">
        {bagi(tampil).map(({ pola, mulai, isi }) => (
          <div
            key={mulai}
            className="grid grid-cols-6 gap-2"
            style={{ gridAutoRows: `${SUSUNAN[pola].baris}cqw` }}
          >
            {isi.map((gambar, i) => {
              const [a, b, c, d] = SUSUNAN[pola].isi[i].split(" / ");
              return (
                <Foto
                  key={mulai + i}
                  gambar={gambar}
                  nomor={mulai + i}
                  letak={[`${a} / ${b}`, `${c} / ${d}`]}
                  urutan={i}
                  onBuka={() => setBuka(mulai + i)}
                />
              );
            })}
          </div>
        ))}
      </div>
      {tampil.length < foto.length && (
        <button
          type="button"
          onClick={() => setSemua(true)}
          className={`mx-auto mt-8 flex min-h-12 cursor-pointer items-center rounded-lg border-[1.5px] border-[color:var(--w-cdb080,#CDB080)]/60 px-6 font-bold text-[color:var(--w-f3e6cb,#F3E6CB)] ${FOKUS_TERANG}`}
        >
          Lihat {foto.length - tampil.length} foto lagi
        </button>
      )}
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
