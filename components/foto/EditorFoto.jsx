"use client";

import {
  Crop,
  FlipHorizontal2,
  Layers,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { warnaKanvas } from "@/lib/saranWarna";
import {
  ATURAN,
  AWAL,
  BENTUK,
  KERTAS,
  LATAR,
  NADA,
  RASIO,
  pasRasio,
  tanpaSuntingan,
} from "@/lib/suntingan";
import { gambarSuntingan, keFile, muatFoto, tegakkan } from "@/lib/suntingFoto";
import KotakPotong from "./KotakPotong";

const SISI_HASIL = 1400;
const TAB = [
  ["potong", "Potong", Crop],
  ["latar", "Latar", Layers],
  ["warna", "Warna", SlidersHorizontal],
];
const pilih = (aktif) =>
  `min-h-11 shrink-0 cursor-pointer rounded-full border-[1.5px] px-4 font-semibold whitespace-nowrap ${aktif ? "border-tinta bg-tinta text-white" : "border-garis bg-white hover:border-tepi"} ${FOKUS}`;

const Baris = ({ judul, children }) => (
  <div>
    <p className="mb-2 font-semibold">{judul}</p>
    {children}
  </div>
);
const Keping = ({ daftar, nilai, onPilih, label }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {daftar.map(([id, nama]) => (
      <button
        key={id}
        type="button"
        aria-pressed={id === nilai}
        onClick={() => onPilih(id)}
        className={pilih(id === nilai)}
      >
        {nama}
      </button>
    ))}
  </div>
);
const Geser = ({ nama, nilai, min, maks, onUbah }) => (
  <label className="block">
    <span className="flex justify-between font-semibold">
      {nama}
      <span className="text-redup tabular-nums">{nilai}</span>
    </span>
    <input
      type="range"
      min={min}
      max={maks}
      value={nilai}
      onChange={(e) => onUbah(Number(e.target.value))}
      className="h-9 w-full accent-ceri"
    />
  </label>
);

// Rasio yang diketik sendiri, misalnya 5 banding 7
function RasioSendiri({ onPakai }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const angka = (n) => Math.min(100, Math.max(0, Number(n) || 0));
  const nilai = angka(a) && angka(b) ? angka(a) / angka(b) : 0;
  const benar = nilai >= 0.2 && nilai <= 5;
  const KOTAK = `h-11 w-16 rounded-lg border border-tepi bg-white text-center text-base ${FOKUS}`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="number"
        inputMode="decimal"
        min="1"
        max="100"
        aria-label="Rasio lebar"
        placeholder="5"
        value={a}
        onChange={(e) => setA(e.target.value)}
        className={KOTAK}
      />
      <span className="font-bold">:</span>
      <input
        type="number"
        inputMode="decimal"
        min="1"
        max="100"
        aria-label="Rasio tinggi"
        placeholder="7"
        value={b}
        onChange={(e) => setB(e.target.value)}
        className={KOTAK}
      />
      <button
        type="button"
        disabled={!benar}
        onClick={() => onPakai(nilai)}
        className={gayaTombol("garis")}
      >
        Pakai rasio ini
      </button>
    </div>
  );
}

// Menyunting satu foto satu layar penuh. sumber: alamat foto aslinya. onPakai
// menerima { file, suntingan }, file null kalau fotonya tidak diubah.
export default function EditorFoto({
  judul,
  sumber,
  awal,
  kertas = "9:16",
  onPakai,
  onTutup,
}) {
  const ref = useRef(null);
  const kanvas = useRef(null);
  const [gambar, setGambar] = useState(null);
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);
  const [tab, setTab] = useState("potong");
  const [s, setS] = useState(() => ({ ...AWAL, kertas, ...awal }));
  // Rasio kotak potong dalam piksel, null kalau bebas
  const [rasio, setRasio] = useState({ id: "bebas", nilai: null });
  const atur = (baru) => setS((lama) => ({ ...lama, ...baru }));

  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    let batal = false;
    muatFoto(sumber).then(
      (g) => !batal && setGambar(g),
      (e) => !batal && setGalat(e.message),
    );
    return () => {
      batal = true;
    };
  }, [sumber]);

  // Foto yang sudah tegak, dipakai semua tab
  const tegak = useMemo(
    () => gambar && tegakkan(gambar, { putar: s.putar, balik: s.balik }),
    [gambar, s.putar, s.balik],
  );
  const alamatTegak = useMemo(
    () => tegak?.toDataURL("image/jpeg", 0.8),
    [tegak],
  );
  const warnaFoto = useMemo(() => (tegak ? warnaKanvas(tegak) : []), [tegak]);
  const k =
    rasio.nilai && tegak ? (rasio.nilai * tegak.height) / tegak.width : null;

  useEffect(() => {
    if (!tegak || tab === "potong") return;
    const id = requestAnimationFrame(() => {
      const hasil = gambarSuntingan(tegak, s, 760);
      const layar = kanvas.current;
      if (!layar) return;
      layar.width = hasil.width;
      layar.height = hasil.height;
      layar.getContext("2d").drawImage(hasil, 0, 0);
    });
    return () => cancelAnimationFrame(id);
  }, [tegak, tab, s]);

  const pilihRasio = (id) => {
    const nilai =
      id === "asli"
        ? tegak.width / tegak.height
        : RASIO.find(([x]) => x === id)[2];
    setRasio({ id, nilai });
    if (nilai)
      atur({
        potong: pasRasio(s.potong, (nilai * tegak.height) / tegak.width),
      });
  };
  const putar = (arah) => {
    // Kotaknya ikut berputar, jadi bagian yang dipilih tetap sama
    const { x, y, w, h } = s.potong;
    atur({
      putar: (s.putar + arah + 4) % 4,
      potong:
        arah > 0
          ? { x: 1 - y - h, y: x, w: h, h: w }
          : { x: y, y: 1 - x - w, w: h, h: w },
    });
    setRasio({ id: "bebas", nilai: null });
  };
  const balik = () =>
    atur({
      balik: !s.balik,
      potong: { ...s.potong, x: 1 - s.potong.x - s.potong.w },
    });
  const selesai = async () => {
    setProses(true);
    setGalat("");
    try {
      const file = tanpaSuntingan(s)
        ? null
        : await keFile(gambarSuntingan(tegak, s, SISI_HASIL));
      await onPakai({ file, suntingan: file && s });
    } catch (e) {
      setGalat(e.message);
      setProses(false);
    }
  };
  const berkertas = ["buram", "warna", "gradasi"].includes(s.latar);

  return createPortal(
    <dialog
      ref={ref}
      aria-label={judul}
      onCancel={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!proses) onTutup();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-white p-0 text-tinta open:flex open:flex-col"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-garis px-3 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 lg:px-6">
        <button
          type="button"
          disabled={proses}
          onClick={onTutup}
          className={gayaTombol("teks")}
        >
          Batal
        </button>
        <h2 className="min-w-0 truncate text-center font-bold lg:text-xl">
          {judul}
        </h2>
        <button
          type="button"
          disabled={proses || !tegak}
          onClick={selesai}
          className={`min-h-11! px-4! ${gayaTombol("utama")}`}
        >
          {proses ? "Menyimpan" : "Pakai foto"}
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative min-h-0 flex-1 overflow-hidden bg-[#1d191b] p-7 max-lg:h-[46dvh] max-lg:flex-none lg:p-10">
          {!tegak && !galat && (
            <p className="grid h-full place-items-center text-white">
              Membuka foto
            </p>
          )}
          {tegak && tab === "potong" && (
            <div className="grid h-full place-items-center [container-type:size]">
              <div
                className="relative"
                style={{
                  aspectRatio: `${tegak.width} / ${tegak.height}`,
                  width: `min(100cqw, ${(tegak.width / tegak.height) * 100}cqh)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={alamatTegak}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 size-full max-w-none select-none"
                />
                <KotakPotong
                  nilai={s.potong}
                  k={k}
                  onUbah={(potong) => atur({ potong })}
                />
              </div>
            </div>
          )}
          {tegak && tab !== "potong" && (
            <canvas
              ref={kanvas}
              role="img"
              aria-label="Hasil suntingan"
              onClick={(e) => {
                if (s.latar !== "fokus") return;
                const r = e.currentTarget.getBoundingClientRect();
                // Gambarnya di tengah kotak, jadi pinggirannya dikurangi dulu
                const skala = Math.min(
                  r.width / e.currentTarget.width,
                  r.height / e.currentTarget.height,
                );
                const [w, h] = [
                  e.currentTarget.width * skala,
                  e.currentTarget.height * skala,
                ];
                const x = (e.clientX - r.left - (r.width - w) / 2) / w;
                const y = (e.clientY - r.top - (r.height - h) / 2) / h;
                atur({
                  titik: {
                    x: Math.min(1, Math.max(0, x)),
                    y: Math.min(1, Math.max(0, y)),
                  },
                });
              }}
              className={`size-full object-contain ${s.latar === "fokus" ? "cursor-crosshair" : ""}`}
            />
          )}
        </div>

        <div className="flex min-h-0 flex-col max-lg:flex-1 lg:w-96 lg:shrink-0 lg:border-l lg:border-garis">
          <div
            role="tablist"
            aria-label="Alat"
            className="flex shrink-0 gap-1 border-b border-garis p-2"
          >
            {TAB.map(([id, nama, Ikon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg font-bold ${tab === id ? "bg-tinta text-white" : "hover:bg-kabut"} ${FOKUS}`}
              >
                <Ikon aria-hidden="true" size={18} />
                {nama}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:p-6">
            <p
              role="alert"
              className="mb-3 font-semibold text-ceri empty:hidden"
            >
              {galat}
            </p>
            {tegak && tab === "potong" && (
              <div className="grid gap-5">
                <Baris judul="Rasio">
                  <Keping
                    label="Rasio"
                    daftar={RASIO}
                    nilai={rasio.id}
                    onPilih={pilihRasio}
                  />
                </Baris>
                <Baris judul="Rasio sendiri">
                  <RasioSendiri
                    onPakai={(nilai) => {
                      setRasio({ id: "sendiri", nilai });
                      atur({
                        potong: pasRasio(
                          s.potong,
                          (nilai * tegak.height) / tegak.width,
                        ),
                      });
                    }}
                  />
                </Baris>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => putar(-1)}
                    className={gayaTombol("teks")}
                  >
                    <RotateCcw aria-hidden="true" size={18} />
                    Putar kiri
                  </button>
                  <button
                    type="button"
                    onClick={() => putar(1)}
                    className={gayaTombol("teks")}
                  >
                    <RotateCw aria-hidden="true" size={18} />
                    Putar kanan
                  </button>
                  <button
                    type="button"
                    aria-pressed={s.balik}
                    onClick={balik}
                    className={gayaTombol("teks")}
                  >
                    <FlipHorizontal2 aria-hidden="true" size={18} />
                    Balik
                  </button>
                </div>
              </div>
            )}
            {tegak && tab === "latar" && (
              <div className="grid gap-5">
                <Baris judul="Latar belakang">
                  <Keping
                    label="Latar belakang"
                    daftar={LATAR}
                    nilai={s.latar}
                    onPilih={(latar) => atur({ latar })}
                  />
                </Baris>
                {s.latar === "tidak" && (
                  <p className="text-redup">
                    Fotonya memenuhi layar. Pilih latar lain kalau fotonya
                    mendatar atau mau diberi bingkai.
                  </p>
                )}
                {s.latar === "fokus" && (
                  <p className="text-redup">
                    Tekan fotonya untuk memilih bagian yang tetap tajam.
                  </p>
                )}
                {["warna", "gradasi"].includes(s.latar) && (
                  <Baris judul="Warna latar">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {[...warnaFoto, "#FFFFFF", "#F3EEE7", "#1F1B1D"].map(
                        (w) => (
                          <button
                            key={w}
                            type="button"
                            aria-label={`Warna ${w}`}
                            aria-pressed={s.warna === w}
                            onClick={() => atur({ warna: w })}
                            className={`size-11 cursor-pointer rounded-full border border-black/15 ${s.warna === w ? "ring-3 ring-ceri ring-offset-2" : ""} ${FOKUS}`}
                            style={{ backgroundColor: w }}
                          />
                        ),
                      )}
                      <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-garis bg-white pr-4 pl-2 font-semibold has-focus-visible:outline-3 has-focus-visible:outline-ceri">
                        <input
                          type="color"
                          value={s.warna}
                          onChange={(e) => atur({ warna: e.target.value })}
                          className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch-wrapper]:p-0"
                        />
                        Warna lain
                      </label>
                    </div>
                  </Baris>
                )}
                {["buram", "fokus"].includes(s.latar) && (
                  <Geser
                    nama="Keburaman"
                    nilai={s.kabur}
                    min={5}
                    maks={100}
                    onUbah={(kabur) => atur({ kabur })}
                  />
                )}
                {s.latar !== "tidak" && (
                  <Geser
                    nama={
                      s.latar === "fokus" ? "Bagian yang tajam" : "Ukuran foto"
                    }
                    nilai={s.ukuran}
                    min={40}
                    maks={100}
                    onUbah={(ukuran) => atur({ ukuran })}
                  />
                )}
                {berkertas && (
                  <>
                    <Geser
                      nama="Naik turun"
                      nilai={s.letak}
                      min={0}
                      maks={100}
                      onUbah={(letak) => atur({ letak })}
                    />
                    <Baris judul="Bentuk foto">
                      <Keping
                        label="Bentuk foto"
                        daftar={BENTUK}
                        nilai={s.bentuk}
                        onPilih={(bentuk) => atur({ bentuk })}
                      />
                    </Baris>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                      <input
                        type="checkbox"
                        checked={s.garis}
                        onChange={(e) => atur({ garis: e.target.checked })}
                        className="size-5 accent-ceri"
                      />
                      Tepi putih di sekeliling foto
                    </label>
                    <Baris judul="Ukuran latar">
                      <Keping
                        label="Ukuran latar"
                        daftar={KERTAS.map((x) => [x, x])}
                        nilai={s.kertas}
                        onPilih={(x) => atur({ kertas: x })}
                      />
                    </Baris>
                  </>
                )}
              </div>
            )}
            {tegak && tab === "warna" && (
              <div className="grid gap-5">
                <Baris judul="Nuansa">
                  <Keping
                    label="Nuansa"
                    daftar={Object.entries(NADA).map(([id, [nama]]) => [
                      id,
                      nama,
                    ])}
                    nilai={s.nada}
                    onPilih={(nada) => atur({ nada })}
                  />
                </Baris>
                {ATURAN.map(([id, nama]) => (
                  <Geser
                    key={id}
                    nama={nama}
                    nilai={s[id]}
                    min={-100}
                    maks={100}
                    onUbah={(n) => atur({ [id]: n })}
                  />
                ))}
              </div>
            )}
            {tegak && !tanpaSuntingan(s) && (
              <button
                type="button"
                onClick={() => {
                  setS({ ...AWAL, kertas });
                  setRasio({ id: "bebas", nilai: null });
                }}
                className={`mt-6 ${gayaTombol("teks")}`}
              >
                Kembalikan ke foto asli
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
