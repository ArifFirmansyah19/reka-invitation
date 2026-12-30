"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM } from "@/components/admin/gaya";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { AGAMA } from "@/lib/kutipan";

// Diambil sekali saja selama halamannya terbuka
let permintaan;
const ambil = () =>
  (permintaan ??= fetch("/api/kutipan")
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []));

const SENDIRI = "Tulis sendiri";

const TAMPIL = {
  keduanya: "Arab dan artinya",
  arab: "Arab saja",
  teks: "Artinya saja",
};

const Arab = ({ teks }) => (
  <span
    lang="ar"
    dir="rtl"
    className="mb-2 block text-right font-[family-name:var(--font-arab)] text-[23px] leading-[1.95]"
  >
    {teks}
  </span>
);

function PilihTampil({ nilai, onPilih }) {
  return (
    <div role="group" aria-label="Tulisan yang tampil" className="mt-5">
      <p className="mb-2 font-semibold">Yang tampil di undangan</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(TAMPIL).map(([id, nama]) => (
          <button
            key={id}
            type="button"
            aria-pressed={nilai === id}
            onClick={() => onPilih(id)}
            className={`min-h-11 max-lg:rounded-full max-lg:border ${pilihan(nilai === id)} ${FOKUS}`}
          >
            {nama}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Kutipan({ isi, onUbah }) {
  const [daftar, setDaftar] = useState(null);
  const [jenis, setJenis] = useState("");
  useEffect(() => {
    let batal = false;
    ambil().then((d) => !batal && setDaftar(d));
    return () => {
      batal = true;
    };
  }, []);
  const terpilih = daftar?.find((k) => k.teks === isi.teks);
  const agama = AGAMA.filter((a) => daftar?.some((k) => k.agama === a));
  const buka =
    jenis ||
    (terpilih?.agama ?? (isi.teks || !agama.length ? SENDIRI : agama[0]));
  const tampil = Object.hasOwn(TAMPIL, isi.tampil ?? "")
    ? isi.tampil
    : "keduanya";
  const pilihTampil = (nilai) => onUbah({ ...isi, tampil: nilai });
  const berarab = daftar?.some((k) => k.agama === buka && k.arab);
  if (!daftar) return <p className="text-redup">Memuat pilihan kutipan.</p>;
  return (
    <>
      <div
        role="group"
        aria-label="Jenis kutipan"
        className="flex flex-wrap gap-2"
      >
        {[...agama, SENDIRI].map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={buka === a}
            onClick={() => setJenis(a)}
            className={`min-h-11 max-lg:rounded-full max-lg:border ${pilihan(buka === a)} ${FOKUS}`}
          >
            {a}
          </button>
        ))}
      </div>
      {(buka === SENDIRI ? isi.arab : berarab) && (
        <PilihTampil nilai={tampil} onPilih={pilihTampil} />
      )}
      {buka === SENDIRI ? (
        <div className="mt-5 grid gap-4">
          <Kolom label="Isi kutipan">
            <textarea
              rows={4}
              maxLength={400}
              value={isi.teks ?? ""}
              onChange={(e) => onUbah({ ...isi, teks: e.target.value })}
              placeholder="Contoh: Dari sekian banyak jalan, kami dipertemukan di jalan yang sama."
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Tulisan Arab" ket="Boleh dikosongkan.">
            <textarea
              rows={3}
              maxLength={700}
              dir="rtl"
              lang="ar"
              value={isi.arab ?? ""}
              onChange={(e) => onUbah({ ...isi, arab: e.target.value })}
              className={`font-[family-name:var(--font-arab)] text-[23px] leading-[1.9]! ${KOLOM}`}
            />
          </Kolom>
          <Kolom label="Sumber">
            <input
              maxLength={80}
              value={isi.sumber ?? ""}
              onChange={(e) => onUbah({ ...isi, sumber: e.target.value })}
              placeholder="Contoh: QS. Ar-Rum: 21"
              className={KOLOM}
            />
          </Kolom>
        </div>
      ) : (
        <ul className="mt-5 grid gap-3">
          {daftar
            .filter((k) => k.agama === buka)
            .map((k) => {
              const dipakai = k.id === terpilih?.id;
              return (
                <li key={k.id}>
                  <button
                    type="button"
                    aria-pressed={dipakai}
                    onClick={() =>
                      onUbah({
                        teks: k.teks,
                        sumber: k.sumber,
                        arab: k.arab ?? "",
                        tampil,
                      })
                    }
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors ${dipakai ? "border-ceri bg-ceri-muda" : "border-garis bg-white hover:border-tepi"} ${FOKUS}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] ${dipakai ? "border-ceri bg-ceri text-white" : "border-tepi"}`}
                    >
                      {dipakai && <Check size={15} strokeWidth={3.5} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      {k.arab && tampil !== "teks" && <Arab teks={k.arab} />}
                      {(!k.arab || tampil !== "arab") && (
                        <span className="block leading-relaxed">{k.teks}</span>
                      )}
                      {k.sumber && (
                        <span className="mt-1 block text-sm font-semibold">
                          {k.sumber}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
        </ul>
      )}
    </>
  );
}
