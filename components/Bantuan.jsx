"use client";

import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TAUTAN_TEKS, FOKUS, TAUTAN, WADAH } from "@/components/landing/gaya";
import { Kepala } from "@/components/admin/Bagian";
import { uraiJawaban } from "@/lib/bantuan";

// Alamat https:// di dalam tulisan dijadikan link
const denganTautan = (teks) =>
  teks.split(/(https:\/\/[^\s]+[^\s.,;:!?)])/).map((x, i) =>
    i % 2 ? (
      <a
        key={i}
        href={x}
        target="_blank"
        rel="noopener noreferrer"
        className={`${TAUTAN_TEKS} wrap-anywhere ${FOKUS}`}
      >
        {x.replace(/^https:\/\//, "")}
      </a>
    ) : (
      x
    ),
  );

// Jawaban yang ditulis admin
export const IsiJawaban = ({ jawab }) =>
  uraiJawaban(jawab).map((b, i) =>
    Array.isArray(b) ? (
      <ol key={i} className="mb-3 list-decimal pl-6 marker:font-bold last:mb-0">
        {b.map((l, n) => (
          <li key={n} className="py-1.5 pl-1.5">
            {denganTautan(l)}
          </li>
        ))}
      </ol>
    ) : (
      <p key={i} className="mb-3 wrap-anywhere last:mb-0">
        {denganTautan(b)}
      </p>
    ),
  );

// Satu pertanyaan. Dipakai juga di halaman depan.
export function Tanya({ t, buka }) {
  return (
    <details
      id={t.id}
      open={buka || undefined}
      className="group scroll-mt-6 border-b border-tinta/20"
    >
      <summary
        className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-4 text-lg leading-snug font-bold [&::-webkit-details-marker]:hidden ${FOKUS}`}
      >
        {t.tanya}
        <ChevronDown
          aria-hidden="true"
          size={22}
          className="shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="max-w-[64ch] pb-6 text-lg text-pretty">
        {t.jawab && <IsiJawaban jawab={t.jawab} />}
        {t.teks?.map((p) => (
          <p key={p} className="mb-3 last:mb-0">
            {p}
          </p>
        ))}
        {t.status && (
          <dl>
            {t.status.map(([nama, arti]) => (
              <div key={nama} className="py-2">
                <dt className="font-bold">{nama}</dt>
                <dd>{arti}</dd>
              </div>
            ))}
          </dl>
        )}
        {t.langkah && (
          <ol className="list-decimal pl-6 marker:font-bold">
            {t.langkah.map((l) => (
              <li key={l} className="py-1.5 pl-1.5">
                {l}
              </li>
            ))}
          </ol>
        )}
        {t.tautan && (
          <Link href={t.tautan[0]} className={`mt-2 ${TAUTAN} ${FOKUS}`}>
            {t.tautan[1]}
          </Link>
        )}
      </div>
    </details>
  );
}

const semuaKata = (t) =>
  [t.tanya, t.jawab, t.teks, t.status, t.langkah]
    .flat(2)
    .join(" ")
    .toLowerCase();

// dalam: dibuka di akun pelanggan, jadi kepalanya mengikuti halaman lain di sana
export default function Bantuan({ kelompok, dalam = false }) {
  const [cari, setCari] = useState("");
  // Link seperti /bantuan#belum-aktif langsung membuka jawabannya
  useEffect(() => {
    const buka = () => {
      const tujuan = document.getElementById(location.hash.slice(1));
      if (tujuan?.tagName !== "DETAILS") return;
      tujuan.open = true;
      tujuan.scrollIntoView();
    };
    buka();
    window.addEventListener("hashchange", buka);
    return () => window.removeEventListener("hashchange", buka);
  }, []);

  const Isi = dalam ? "div" : "main";
  const kata = cari.toLowerCase().split(/\s+/).filter(Boolean);
  const tampil = kelompok
    .map((k) => ({
      ...k,
      isi: k.isi.filter((t) => {
        const teks = semuaKata(t);
        return kata.every((x) => teks.includes(x));
      }),
    }))
    .filter((k) => k.isi.length);

  return (
    <>
      <div className={dalam ? "" : "bg-biru-lembut"}>
        <div className={dalam ? "" : `${WADAH} pt-8 pb-10 lg:pt-14 lg:pb-16`}>
          {dalam ? (
            <Kepala judul="Bantuan" />
          ) : (
            <h1 className="text-[clamp(40px,6vw,84px)] leading-[0.95] font-extrabold tracking-[-0.05em]">
              Ada kendala apa?
            </h1>
          )}
          <label
            className={`relative block max-w-2xl ${dalam ? "" : "mt-6 lg:mt-10"}`}
          >
            <span className="sr-only">Cari di Bantuan</span>
            <Search
              aria-hidden="true"
              size={22}
              className="absolute top-1/2 left-4.5 -translate-y-1/2"
            />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Misalnya: belum aktif"
              className={`h-15 w-full rounded max-lg:rounded-xl border-[1.5px] border-tinta bg-white pr-4 pl-13 text-lg placeholder:text-redup ${FOKUS}`}
            />
          </label>
        </div>
      </div>
      <Isi
        className={`grid gap-x-16 ${dalam ? "pt-5 lg:grid-cols-[200px_1fr] lg:pt-10" : `${WADAH} pt-8 pb-20 lg:grid-cols-[250px_1fr] lg:pt-14 lg:pb-28`}`}
      >
        <nav
          aria-label="Topik bantuan"
          className="max-lg:-mx-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:[scrollbar-width:none] lg:sticky lg:top-24 lg:self-start"
        >
          <ul className="flex gap-2.5 lg:flex-col lg:gap-0">
            {tampil.map((k) => (
              <li key={k.id} className="shrink-0">
                <a
                  href={`#${k.id}`}
                  className={`inline-flex min-h-11 items-center font-semibold max-lg:rounded-xl max-lg:border-[1.5px] max-lg:border-tinta max-lg:px-4 lg:text-lg transition-colors hover:text-ceri ${FOKUS}`}
                >
                  {k.nama}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div aria-live="polite">
          {tampil.map((k) => (
            <section
              key={k.id}
              id={k.id}
              aria-labelledby={`topik-${k.id}`}
              className="scroll-mt-4 pt-10 lg:pt-14 lg:first:pt-0"
            >
              <h2
                id={`topik-${k.id}`}
                className="border-b-2 border-tinta pb-3 text-3xl leading-tight font-bold tracking-[-0.03em]"
              >
                {k.nama}
              </h2>
              {k.isi.map((t) => (
                <Tanya
                  key={`${t.id}-${tampil.length}`}
                  t={t}
                  buka={
                    kata.length > 0 && tampil.flatMap((x) => x.isi).length < 4
                  }
                />
              ))}
            </section>
          ))}
          {!tampil.length && (
            <p className="pt-10 text-lg">
              Belum ada jawaban untuk &ldquo;{cari}&rdquo;. Coba kata lain, atau
              tanyakan ke admin.
            </p>
          )}
        </div>
      </Isi>
    </>
  );
}
