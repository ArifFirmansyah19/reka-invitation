"use client";

import {
  Clock3,
  Keyboard,
  RotateCw,
  SendHorizontal,
  Smile,
} from "lucide-react";
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { KABAR_CHAT } from "@/lib/sinyal";
import Centang from "./Centang";
import PilihEmoji from "./PilihEmoji";

const MAKS = 1000;
const GALAT = {
  sering: "Terlalu cepat. Tunggu sebentar, lalu kirim lagi.",
  isi: "Pesannya kosong atau terlalu panjang.",
};

// Jamnya mengikuti HP yang membuka, jadi baru digambar di browser
const diam = () => () => {};
const useDiBrowser = () =>
  useSyncExternalStore(
    diam,
    () => true,
    () => false,
  );

const jam = (w) =>
  new Date(w).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
const hari = (w) => {
  const d = new Date(w);
  const beda = Math.round(
    (new Date().setHours(0, 0, 0, 0) - new Date(w).setHours(0, 0, 0, 0)) /
      864e5,
  );
  if (beda === 0) return "Hari ini";
  if (beda === 1) return "Kemarin";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    ...(d.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  });
};

const denganTautan = (teks) =>
  teks.split(/(https?:\/\/[^\s]+[^\s.,;:!?)])/).map((x, i) =>
    i % 2 ? (
      <a
        key={i}
        href={x}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold underline underline-offset-2"
      >
        {x}
      </a>
    ) : (
      x
    ),
  );

// Satu sampai tiga emoji saja ditampilkan besar
const CUMA_EMOJI =
  /^(?:\p{RI}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{EMod}|\u200D\p{Extended_Pictographic})*){1,3}$/u;

function Gelembung({ p, dibaca, sampai, onUlang }) {
  const besar = CUMA_EMOJI.test(p.isi);
  return (
    <li
      className={`flex max-w-[84%] flex-col lg:max-w-[70%] ${p.saya ? "items-end self-end" : "items-start self-start"}`}
    >
      <div
        className={`flex flex-wrap items-end justify-end gap-x-2.5 rounded-2xl px-3 py-2 shadow-[0_1px_1px_rgb(31_27_29/0.1)] ${
          p.saya ? "rounded-br-sm bg-ceri-muda" : "rounded-bl-sm bg-white"
        } ${p.gagal ? "opacity-70" : ""}`}
      >
        <p
          className={`mr-auto min-w-0 whitespace-pre-wrap wrap-anywhere ${besar ? "text-[42px] leading-tight" : "leading-snug"}`}
        >
          {denganTautan(p.isi)}
        </p>
        <span className="-mb-0.5 flex items-center gap-1 text-xs text-redup tabular-nums">
          {p.id ? (
            jam(p.waktu)
          ) : p.gagal ? (
            "Belum terkirim"
          ) : (
            <Clock3 aria-label="Mengirim" size={14} />
          )}
          {p.saya && p.id && (
            <Centang sampai={p.id <= sampai} dibaca={p.id <= dibaca} />
          )}
        </span>
      </div>
      {p.gagal && (
        <button
          type="button"
          onClick={onUlang}
          className={`mt-1 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold text-ceri ${FOKUS}`}
        >
          <RotateCw aria-hidden="true" size={15} />
          Kirim lagi
        </button>
      )}
    </li>
  );
}

// Isi satu obrolan, dipakai pelanggan dan admin. untuk: id pelanggan, hanya
// diisi di halaman admin. cepat: pertanyaan yang tinggal ditekan.
export default function RuangChat({ awal, untuk, sambutan, cepat = [] }) {
  const siap = useDiBrowser();
  const [pesan, setPesan] = useState(awal.pesan);
  const [dibaca, setDibaca] = useState(awal.dibaca);
  const [sampai, setSampai] = useState(awal.diterima ?? 0);
  const [tulis, setTulis] = useState("");
  const [emoji, setEmoji] = useState(false);
  const [galat, setGalat] = useState("");
  const gulir = useRef(null);
  const kolom = useRef(null);
  const diBawah = useRef(true);
  const akhir = useRef(awal.pesan.at(-1)?.id ?? 0);
  const sedang = useRef(false);
  const lagi = useRef(false);

  const ambil = useCallback(async () => {
    if (sedang.current) {
      lagi.current = true;
      return;
    }
    sedang.current = true;
    do {
      lagi.current = false;
      const q = new URLSearchParams({
        setelah: akhir.current,
        tandai: document.hidden ? "0" : "1",
        ...(untuk && { untuk }),
      });
      const d = await fetch(`/api/chat?${q}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      if (!d) break;
      setDibaca((n) => Math.max(n, d.dibaca));
      setSampai((n) => Math.max(n, d.diterima));
      if (d.pesan.length) {
        akhir.current = Math.max(akhir.current, d.pesan.at(-1).id);
        setPesan((lama) => {
          const ada = new Set(lama.map((x) => x.id));
          const baru = d.pesan.filter((x) => !ada.has(x.id));
          // Pesan sendiri yang jawabannya belum sempat kembali
          const sisa = lama.filter(
            (x) => x.id || !baru.some((y) => y.saya && y.isi === x.isi),
          );
          return [
            ...[...sisa.filter((x) => x.id), ...baru].sort(
              (a, b) => a.id - b.id,
            ),
            ...sisa.filter((x) => !x.id),
          ];
        });
      }
    } while (lagi.current);
    sedang.current = false;
  }, [untuk]);

  // Yang pertama sekaligus mencatat pesannya sudah dibaca
  useEffect(() => {
    ambil();
    window.addEventListener(KABAR_CHAT, ambil);
    return () => window.removeEventListener(KABAR_CHAT, ambil);
  }, [ambil]);

  // Tetap di pesan terbaru, kecuali sedang membaca yang lama
  useLayoutEffect(() => {
    const g = gulir.current;
    if (g && diBawah.current) g.scrollTop = g.scrollHeight;
  }, [pesan, siap]);
  // Papan ketik HP terbuka: kotaknya mengecil, pesan terakhir tetap terlihat
  useEffect(() => {
    const g = gulir.current;
    const o = new ResizeObserver(() => {
      if (diBawah.current) g.scrollTop = g.scrollHeight;
    });
    o.observe(g);
    return () => o.disconnect();
  }, []);

  const kirim = async (isi, kunci = crypto.randomUUID()) => {
    diBawah.current = true;
    setGalat("");
    setPesan((lama) => [
      ...lama.filter((x) => x.kunci !== kunci),
      { kunci, saya: true, isi },
    ]);
    const d = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isi, untuk }),
    })
      .then((r) => r.json())
      .catch(() => null);
    if (d?.id)
      setPesan((lama) => {
        const tanpa = lama.filter((x) => x.kunci !== kunci);
        if (tanpa.some((x) => x.id === d.id)) return tanpa;
        const jadi = [...tanpa, { id: d.id, saya: true, isi, waktu: d.waktu }];
        return [
          ...jadi.filter((x) => x.id).sort((a, b) => a.id - b.id),
          ...jadi.filter((x) => !x.id),
        ];
      });
    else {
      setGalat(GALAT[d?.galat] ?? "");
      setPesan((lama) =>
        lama.map((x) => (x.kunci === kunci ? { ...x, gagal: true } : x)),
      );
    }
  };
  const serahkan = () => {
    const isi = tulis.trim();
    if (!isi) return;
    setTulis("");
    kirim(isi);
    if (!emoji) kolom.current?.focus();
  };
  // Emoji masuk di letak kursor
  const sisipkan = (e) => {
    const k = kolom.current;
    const [dari, ke] = [k.selectionStart, k.selectionEnd];
    if (tulis.length - (ke - dari) + e.length > MAKS) return;
    k.setRangeText(e, dari, ke, "end");
    setTulis(k.value);
    if (window.matchMedia("(pointer: fine)").matches) k.focus();
  };
  // Di HP papan emoji menggantikan papan ketik, seperti di WhatsApp
  const tekanEmoji = () => {
    if (emoji) kolom.current?.focus();
    else if (window.matchMedia("(pointer: coarse)").matches)
      kolom.current?.blur();
    setEmoji(!emoji);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden max-lg:-mx-4 max-lg:-mb-3 lg:rounded-lg lg:border lg:border-garis lg:bg-kabut">
      <div
        ref={gulir}
        onScroll={(e) => {
          const g = e.currentTarget;
          diBawah.current = g.scrollHeight - g.scrollTop - g.clientHeight < 80;
        }}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 lg:p-6"
      >
        <ol
          role="log"
          aria-label="Isi chat"
          className="flex min-h-full flex-col justify-end gap-2"
        >
          {siap && !pesan.length && sambutan && (
            <li className="m-auto max-w-[34ch] py-6 text-center">{sambutan}</li>
          )}
          {siap &&
            pesan.map((p, i) => {
              const h = hari(p.waktu ?? Date.now());
              const lama = i && hari(pesan[i - 1].waktu ?? Date.now());
              return (
                <Fragment key={p.id ?? p.kunci}>
                  {h !== lama && (
                    <li className="my-2 self-center rounded-full bg-kuning-muda px-3 py-1 text-xs font-semibold text-kuning-tua">
                      {h}
                    </li>
                  )}
                  <Gelembung
                    p={p}
                    dibaca={dibaca}
                    sampai={sampai}
                    onUlang={() => kirim(p.isi, p.kunci)}
                  />
                </Fragment>
              );
            })}
        </ol>
      </div>
      {!pesan.length && cepat.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 px-4 pb-4">
          {cepat.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => kirim(t)}
              className={`${TAUTAN} text-[15px]! ${FOKUS}`}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <p
        role="status"
        className="px-4 pb-2 text-sm font-semibold text-ceri empty:hidden"
      >
        {galat}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          serahkan();
        }}
        className="flex items-end gap-2 bg-white p-2.5 lg:border-t lg:border-garis lg:p-3"
      >
        <div className="flex min-w-0 flex-1 items-end rounded-3xl bg-kabut has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-tepi">
          <button
            type="button"
            aria-label={emoji ? "Tutup emoji" : "Pilih emoji"}
            aria-expanded={emoji}
            onClick={tekanEmoji}
            className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full text-redup transition-colors hover:text-tinta ${FOKUS}`}
          >
            {emoji ? (
              <Keyboard aria-hidden="true" size={23} />
            ) : (
              <Smile aria-hidden="true" size={24} />
            )}
          </button>
          <textarea
            ref={kolom}
            aria-label="Tulis pesan"
            placeholder="Tulis pesan"
            rows={1}
            maxLength={MAKS}
            value={tulis}
            onChange={(e) => setTulis(e.target.value)}
            onPointerDown={() => {
              if (window.matchMedia("(pointer: coarse)").matches)
                setEmoji(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setEmoji(false);
              // Laptop: Enter mengirim. HP: Enter membuat baris baru.
              if (
                e.key !== "Enter" ||
                e.shiftKey ||
                e.nativeEvent.isComposing ||
                !window.matchMedia("(pointer: fine)").matches
              )
                return;
              e.preventDefault();
              serahkan();
            }}
            className={`field-sizing-content max-h-32 min-h-12 min-w-0 flex-1 resize-none bg-transparent py-3 pr-4.5 leading-6 outline-none placeholder:text-redup`}
          />
        </div>
        <button
          type="submit"
          aria-label="Kirim"
          disabled={!tulis.trim()}
          className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-ceri text-white transition-[background-color,scale] hover:bg-ceri-tua active:scale-95 disabled:cursor-default disabled:bg-garis ${FOKUS}`}
        >
          <SendHorizontal aria-hidden="true" size={21} />
        </button>
      </form>
      {emoji && <PilihEmoji onPilih={sisipkan} />}
    </div>
  );
}
