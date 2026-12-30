"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  FilePen,
  GripVertical,
  Puzzle,
  RotateCcw,
  X,
} from "lucide-react";
import { Reorder, useDragControls } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PESAN } from "@/components/coba/pesan";
import { FOKUS, FOKUS_TERANG } from "@/components/landing/gaya";
import { susunCoba } from "@/lib/coba";
import {
  MAKS_KATA,
  NAMA_BAGIAN,
  WAJIB,
  bagianTema,
  disembunyikan,
  rapikanSusun,
  urutanBagian,
} from "@/lib/susun";
import { Kolom } from "./Formulir";
import { KOLOM, gayaTombol } from "./gaya";

const MODE = [
  { id: "isi", nama: "Isi data", ket: "Nama, acara, dan foto", Ikon: FilePen },
  {
    id: "susun",
    nama: "Mode Susun",
    ket: "Urutan, judul, dan kata-kata",
    Ikon: Puzzle,
  },
];

export const PilihMode = ({ mode, onGanti }) => (
  <div
    role="group"
    aria-label="Cara mengatur undangan"
    className="mb-8 grid grid-cols-2 gap-2 rounded-xl bg-tinta/7 p-1.5"
  >
    {MODE.map(({ id, nama, ket, Ikon }) => (
      <button
        key={id}
        type="button"
        aria-pressed={mode === id}
        onClick={(e) => mode !== id && onGanti(id, e.currentTarget.form)}
        className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left leading-tight transition-colors sm:px-4 ${mode === id ? "bg-tinta text-white" : "hover:bg-white/70"} ${FOKUS}`}
      >
        <Ikon aria-hidden="true" size={21} className="shrink-0" />
        <span>
          <span className="block font-bold">{nama}</span>
          <span className="mt-0.5 block text-sm max-sm:hidden">{ket}</span>
        </span>
      </button>
    ))}
  </div>
);

// Warna kepingnya tetap mengikuti bagiannya, jadi mudah dikenali saat berpindah
const WARNA = [
  "bg-ceri-lembut text-ceri-gelap",
  "bg-kuning-lembut text-kuning-gelap",
  "bg-hijau-lembut text-hijau-gelap",
  "bg-biru-lembut text-biru-gelap",
];
const warna = (id) =>
  WARNA[Object.keys(NAMA_BAGIAN).indexOf(id) % WARNA.length];

// Tonjolan di bawah keping yang masuk ke keping berikutnya
const Tonjolan = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute -bottom-3.5 left-16 z-10 size-7 rounded-full border-3 border-(--alas) bg-inherit [clip-path:inset(50%_0_0)]"
  />
);

const IKON = `grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-black/8 active:bg-black/14 disabled:opacity-35 ${FOKUS}`;

// Keping yang tempatnya tetap: pembuka di atas, penutup di bawah
function Tetap({ nama, buka, onBuka, akhir, children }) {
  return (
    <div
      className="relative mb-[3px] rounded-lg bg-tinta text-white"
      style={{ zIndex: akhir ? 0 : 60 }}
    >
      <button
        type="button"
        aria-expanded={buka}
        onClick={onBuka}
        className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-lg py-2 pr-3.5 pl-5 text-left ${FOKUS}`}
      >
        <span className="font-bold">{nama}</span>
        <ChevronDown
          aria-hidden="true"
          size={20}
          className={`shrink-0 transition-transform ${buka ? "rotate-180" : ""}`}
        />
      </button>
      {buka && <div className="grid gap-4 px-5 pt-1 pb-6">{children}</div>}
      {!akhir && <Tonjolan />}
    </div>
  );
}

function Keping({
  id,
  urutan,
  jumlah,
  buka,
  sembunyi,
  catatan,
  judul,
  bisaJudul,
  onBuka,
  onPindah,
  onSembunyi,
  onJudul,
  onLihat,
  onLepas,
}) {
  const kendali = useDragControls();
  const nama = NAMA_BAGIAN[id];
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={kendali}
      onDragEnd={onLepas}
      whileDrag={{ scale: 1.02, boxShadow: "0 14px 30px rgb(31 27 29 / 0.28)" }}
      className={`relative mb-[3px] list-none rounded-lg ${sembunyi ? "bg-garis text-redup" : warna(id)}`}
      style={{ zIndex: jumlah - urutan }}
    >
      <div className="flex min-h-14 items-center">
        <button
          type="button"
          onPointerDown={(e) => kendali.start(e)}
          onKeyDown={(e) => {
            const arah = { ArrowUp: -1, ArrowDown: 1 }[e.key];
            if (!arah) return;
            e.preventDefault();
            onPindah(arah);
          }}
          aria-label={`Geser ${nama}. Bisa juga dengan panah atas dan bawah.`}
          className={`ml-1 cursor-grab touch-none active:cursor-grabbing ${IKON}`}
        >
          <GripVertical aria-hidden="true" size={20} />
        </button>
        <button
          type="button"
          aria-expanded={buka}
          onClick={onBuka}
          className={`flex min-h-14 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-lg py-2 pl-1.5 text-left leading-tight ${FOKUS}`}
        >
          <span className="min-w-0">
            <span className="block font-bold">{judul || nama}</span>
            {(sembunyi || catatan) && (
              <span className="mt-0.5 block text-sm">
                {sembunyi ? "Disembunyikan" : catatan}
              </span>
            )}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={20}
            className={`shrink-0 transition-transform ${buka ? "rotate-180" : ""}`}
          />
        </button>
        {WAJIB.includes(id) ? (
          <span className="w-3 shrink-0" />
        ) : (
          <button
            type="button"
            aria-pressed={sembunyi}
            onClick={onSembunyi}
            aria-label={`${sembunyi ? "Tampilkan" : "Sembunyikan"} ${nama}`}
            title={sembunyi ? "Tampilkan" : "Sembunyikan"}
            className={`mr-1 ${IKON}`}
          >
            {sembunyi ? (
              <EyeOff aria-hidden="true" size={20} />
            ) : (
              <Eye aria-hidden="true" size={20} />
            )}
          </button>
        )}
      </div>
      {buka && (
        <div className="grid gap-4 px-5 pt-1 pb-6">
          {bisaJudul && (
            <Kolom label="Judul bagian">
              <input
                maxLength={MAKS_KATA.judul}
                value={judul}
                onChange={(e) => onJudul(e.target.value)}
                placeholder="Kosongkan untuk judul bawaan tema"
                className={KOLOM}
              />
            </Kolom>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={urutan === 0}
              onClick={() => onPindah(-1)}
              className={gayaTombol("teks")}
            >
              <ArrowUp aria-hidden="true" size={18} />
              Naik
            </button>
            <button
              type="button"
              disabled={urutan === jumlah - 1}
              onClick={() => onPindah(1)}
              className={gayaTombol("teks")}
            >
              <ArrowDown aria-hidden="true" size={18} />
              Turun
            </button>
            {onLihat && (
              <button
                type="button"
                onClick={onLihat}
                className={`lg:hidden ${gayaTombol("teks")}`}
              >
                <Eye aria-hidden="true" size={18} />
                Lihat
              </button>
            )}
          </div>
        </div>
      )}
      <Tonjolan />
    </Reorder.Item>
  );
}

const Kata = ({ label, id, baris, susun, onKata, ...lain }) => {
  const Isi = baris ? "textarea" : "input";
  return (
    <Kolom label={label}>
      <Isi
        rows={baris}
        maxLength={MAKS_KATA[id]}
        value={susun[id] ?? ""}
        onChange={(e) => onKata(id, e.target.value)}
        className={KOLOM}
        {...lain}
      />
    </Kolom>
  );
};

// Hasilnya langsung terlihat. Laptop: di samping daftar. HP: satu layar penuh.
function Pratinjau({ bahan, sorot, terbuka, onTutup }) {
  const bingkai = useRef(null);
  const [siap, setSiap] = useState(0);
  useEffect(() => {
    const terima = (e) => {
      if (
        e.origin === window.location.origin &&
        e.source === bingkai.current?.contentWindow &&
        e.data?.jenis === PESAN
      )
        setSiap((n) => n + 1);
    };
    window.addEventListener("message", terima);
    return () => window.removeEventListener("message", terima);
  }, []);
  useEffect(() => {
    bingkai.current?.contentWindow?.postMessage(
      {
        jenis: PESAN,
        putaran: 0,
        tamu: "Tamu undangan",
        langsung: true,
        booth: "#booth",
        sorot,
        ...bahan,
      },
      window.location.origin,
    );
  }, [bahan, sorot, siap]);
  useEffect(() => {
    if (!terbuka || window.matchMedia("(min-width: 64rem)").matches) return;
    const akar = document.documentElement;
    const lama = akar.style.overflow;
    akar.style.overflow = "hidden";
    return () => {
      akar.style.overflow = lama;
    };
  }, [terbuka]);
  return (
    <div
      className={`max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:flex-col max-lg:bg-tinta lg:sticky lg:top-20 lg:h-[592px] lg:w-[288px] lg:overflow-clip lg:rounded-[30px] lg:ring-7 lg:ring-tinta ${terbuka ? "" : "max-lg:invisible"}`}
    >
      <button
        type="button"
        onClick={onTutup}
        className={`inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 font-bold text-white lg:hidden ${FOKUS_TERANG}`}
      >
        <X aria-hidden="true" size={20} />
        Tutup, lanjut menyusun
      </button>
      <iframe
        ref={bingkai}
        src="/coba/layar"
        title="Hasil susunan undanganmu"
        className="w-full max-lg:min-h-0 max-lg:flex-1 lg:h-[740px] lg:w-[360px] lg:origin-top-left lg:scale-80"
        style={{ backgroundColor: bahan.tema.gelap }}
      />
    </div>
  );
}

export default function ModeSusun({
  isi,
  dasar,
  tema,
  alamat,
  batasFoto,
  pratinjau,
  onUbah,
}) {
  const { susun } = isi;
  const [buka, setBuka] = useState("");
  const [lihat, setLihat] = useState(false);
  const [sorot, setSorot] = useState(null);
  // Bagian yang terakhir digeser, disorot setelah dilepas
  const geser = useRef(null);
  const { urut: bawaan, judul: berjudul } = bagianTema(tema.susunan);
  const urut = urutanBagian(tema.susunan, susun);
  const menempel = ["mundur", "kutipan", "cerita"].filter(
    (id) => !bawaan.includes(id),
  );

  const bahan = useMemo(() => {
    const pakai = (f) => f && { ...f, url: alamat(f.url) };
    const hasil = susunCoba(
      {
        wanita: dasar.wanita ?? "",
        pria: dasar.pria ?? "",
        tanggal_acara: dasar.tanggal_acara,
        isi: {
          ...isi,
          foto: {
            utama: pakai(isi.foto.utama),
            wanita: pakai(isi.foto.wanita),
            pria: pakai(isi.foto.pria),
            galeri: isi.foto.galeri.map(pakai),
          },
          amplop: isi.amplop.map((a) =>
            a.gambar ? { ...a, gambar: alamat(a.gambar) } : a,
          ),
        },
      },
      tema,
      batasFoto,
    );
    // Ucapan contoh tidak ikut, supaya tidak dikira ucapan tamu sungguhan
    return { ...hasil, data: { ...hasil.data, ucapan: [] } };
    // alamat dibuat ulang tiap kali, isinya hanya berubah bersama isi.foto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isi, dasar, tema, batasFoto]);

  const ada = {
    kutipan: isi.kutipan.teks?.trim(),
    turut: isi.turut.some((t) => t.trim()),
    busana: isi.busana.catatan?.trim() || isi.busana.warna.length,
    cerita: isi.cerita.some((c) => c.judul?.trim() || c.isi?.trim()),
    siaran: isi.siaran?.trim(),
    hadiah: isi.amplop.some((a) => a.nomor?.trim() || a.gambar),
  };
  const catatan = (id) =>
    id === "booth" || id === "suara"
      ? `Tampil kalau kamu memakai ${NAMA_BAGIAN[id]}`
      : id in ada && !ada[id]
        ? "Belum diisi, jadi tidak tampil"
        : "";

  const ubah = (baru) => onUbah({ ...susun, ...baru });
  const sorotkan = (id) =>
    setSorot((lama) => ({ id, kali: (lama?.kali ?? 0) + 1 }));
  const pindah = (id, arah) => {
    const i = urut.indexOf(id);
    const j = i + arah;
    if (j < 0 || j >= urut.length) return;
    const baru = [...urut];
    [baru[i], baru[j]] = [baru[j], baru[i]];
    ubah({ urut: baru });
    sorotkan(id);
  };
  const bukaKeping = (id) => {
    setBuka(buka === id ? "" : id);
    if (buka !== id) sorotkan(id);
  };
  const kata = (id, nilai) => ubah({ [id]: nilai });
  const lihatHp = (id) => {
    if (id) sorotkan(id);
    setLihat(true);
  };
  const berubah = Object.keys(rapikanSusun(susun)).length > 0;

  return (
    <section
      aria-labelledby="judul-susun"
      className={`[--alas:#fff] ${pratinjau ? "max-lg:[--alas:var(--color-kabut)]" : ""}`}
    >
      <h2 id="judul-susun" className="text-xl font-bold tracking-[-0.02em]">
        Susun undanganmu
      </h2>
      <p className="mt-1 max-w-[56ch] text-redup">
        Pegang titik-titiknya, lalu geser. Tekan kepingnya untuk mengganti
        judul.
      </p>
      <div className="mt-4 mb-5 flex flex-wrap gap-2.5">
        {pratinjau && (
          <button
            type="button"
            onClick={() => lihatHp()}
            className={`lg:hidden ${gayaTombol("garis")}`}
          >
            <Eye aria-hidden="true" size={19} />
            Lihat hasil
          </button>
        )}
        <button
          type="button"
          disabled={!berubah}
          onClick={() =>
            window.confirm(
              "Kembalikan urutan, judul, dan kata-katanya ke bawaan tema?",
            ) && onUbah({})
          }
          className={gayaTombol("teks")}
        >
          <RotateCcw aria-hidden="true" size={18} />
          Kembali ke bawaan
        </button>
      </div>
      <div
        className={
          pratinjau
            ? "grid items-start gap-x-9 lg:grid-cols-[minmax(0,1fr)_288px]"
            : ""
        }
      >
        <div>
          <Tetap
            nama="Pembuka"
            buka={buka === "pembuka"}
            onBuka={() => bukaKeping("pembuka")}
          >
            <Kata
              label="Salam"
              id="salam"
              susun={susun}
              onKata={kata}
              placeholder="Assalamualaikum, Shalom, atau Halo"
            />
            <Kata
              label="Kalimat pembuka"
              id="pembuka"
              baris={3}
              susun={susun}
              onKata={kata}
              placeholder="Kosongkan untuk kalimat bawaan tema"
            />
          </Tetap>
          <Reorder.Group
            axis="y"
            values={urut}
            onReorder={(baru) => {
              geser.current = true;
              ubah({ urut: baru });
            }}
            className="relative z-10"
          >
            {urut.map((id, i) => (
              <Keping
                key={id}
                id={id}
                urutan={i}
                jumlah={urut.length}
                buka={buka === id}
                sembunyi={disembunyikan(susun, id)}
                catatan={catatan(id)}
                judul={susun.judul?.[id] ?? ""}
                bisaJudul={berjudul.includes(id)}
                onBuka={() => bukaKeping(id)}
                onPindah={(arah) => pindah(id, arah)}
                onSembunyi={() => {
                  const lama = susun.sembunyi ?? [];
                  const tutup = lama.includes(id);
                  ubah({
                    sembunyi: tutup
                      ? lama.filter((x) => x !== id)
                      : [...lama, id],
                  });
                  if (tutup) sorotkan(id);
                }}
                onJudul={(nilai) =>
                  ubah({ judul: { ...susun.judul, [id]: nilai } })
                }
                onLihat={pratinjau && (() => lihatHp(id))}
                onLepas={() => {
                  if (geser.current) sorotkan(id);
                  geser.current = null;
                }}
              />
            ))}
          </Reorder.Group>
          <Tetap
            akhir
            nama="Penutup"
            buka={buka === "penutup"}
            onBuka={() => bukaKeping("penutup")}
          >
            <Kata
              label="Kalimat penutup"
              id="penutup"
              baris={3}
              susun={susun}
              onKata={kata}
              placeholder="Kosongkan untuk kalimat bawaan tema"
            />
          </Tetap>
          {menempel.length > 0 && (
            <p className="mt-4 text-redup">
              Di tema {tema.nama},{" "}
              {menempel
                .map((id) => NAMA_BAGIAN[id].toLowerCase())
                .join(" dan ")}{" "}
              menyatu dengan pembukanya, jadi tidak ikut digeser.
            </p>
          )}
        </div>
        {pratinjau && (
          <Pratinjau
            bahan={bahan}
            sorot={sorot}
            terbuka={lihat}
            onTutup={() => setLihat(false)}
          />
        )}
      </div>
    </section>
  );
}
