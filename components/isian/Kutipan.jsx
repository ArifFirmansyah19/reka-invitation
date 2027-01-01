"use client";

import { Check, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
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

const BAGIAN = {
  arab: {
    nama: "Tulisan Arab",
    maks: 700,
    baris: 3,
    lain: { dir: "rtl", lang: "ar", placeholder: "اكتب هنا" },
    gaya: "font-[family-name:var(--font-arab)] text-[23px] leading-[1.9]!",
  },
  teks: {
    nama: "Isi kutipan",
    maks: 400,
    baris: 4,
    lain: {
      placeholder:
        "Contoh: Dari sekian banyak jalan, kami dipertemukan di jalan yang sama.",
    },
  },
  sumber: {
    nama: "Sumber",
    maks: 80,
    lain: { placeholder: "Contoh: QS. Ar-Rum: 21" },
  },
};

// Tiga bagian yang masing-masing boleh dibuang. Yang dibuang tidak tampil di
// undangan, dan bisa ditambahkan lagi.
function TulisSendiri({ isi, onUbah }) {
  const [pakai, setPakai] = useState(() => {
    const ada = Object.keys(BAGIAN).filter(
      (id) =>
        isi[id] &&
        !(id === "arab" && isi.tampil === "teks") &&
        !(id === "teks" && isi.tampil === "arab"),
    );
    return ada.length ? ada : Object.keys(BAGIAN);
  });
  const simpan = (baru, dipakai = pakai) =>
    onUbah({
      ...Object.fromEntries(
        Object.keys(BAGIAN).map((id) => [
          id,
          dipakai.includes(id) ? (baru[id] ?? isi[id]) || "" : "",
        ]),
      ),
      tampil: "keduanya",
    });
  const atur = (dipakai) => {
    setPakai(dipakai);
    simpan({}, dipakai);
  };
  // Sumber saja tidak berarti apa-apa, jadi satu tulisan harus tersisa
  const tulisan = pakai.filter((id) => id !== "sumber");
  return (
    <div className="mt-5 grid gap-5">
      {Object.entries(BAGIAN).map(([id, b]) => {
        if (!pakai.includes(id)) return null;
        const Isi = b.baris ? "textarea" : "input";
        const bisaHapus = id === "sumber" || tulisan.length > 1;
        return (
          <div key={id}>
            <div className="mb-1.5 flex min-h-9 items-center justify-between gap-3">
              <label htmlFor={`kutipan-${id}`} className="font-semibold">
                {b.nama}
              </label>
              {bisaHapus && (
                <button
                  type="button"
                  onClick={() => atur(pakai.filter((x) => x !== id))}
                  aria-label={`Hapus ${b.nama}`}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full px-2.5 text-sm font-semibold text-redup hover:bg-kabut hover:text-tinta ${FOKUS}`}
                >
                  <X aria-hidden="true" size={16} />
                  Hapus
                </button>
              )}
            </div>
            <Isi
              id={`kutipan-${id}`}
              rows={b.baris}
              maxLength={b.maks}
              value={isi[id] ?? ""}
              onChange={(e) => simpan({ [id]: e.target.value })}
              className={`${b.gaya ?? ""} ${KOLOM}`}
              {...b.lain}
            />
          </div>
        );
      })}
      {pakai.length < 3 && (
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(BAGIAN)
            .filter(([id]) => !pakai.includes(id))
            .map(([id, b]) => (
              <button
                key={id}
                type="button"
                onClick={() => atur([...pakai, id])}
                className={gayaTombol("garis")}
              >
                <Plus aria-hidden="true" size={18} />
                {b.nama}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

// bawaan: kutipan yang sudah tampil dari temanya selama belum memilih sendiri
export default function Kutipan({ isi, bawaan, onUbah }) {
  const [daftar, setDaftar] = useState(null);
  const [jenis, setJenis] = useState("");
  useEffect(() => {
    let batal = false;
    ambil().then((d) => !batal && setDaftar(d));
    return () => {
      batal = true;
    };
  }, []);
  const kosong = !isi.teks && !isi.arab;
  const terpilih = daftar?.find(
    (k) => k.teks === (kosong ? bawaan?.teks : isi.teks),
  );
  const agama = AGAMA.filter((a) => daftar?.some((k) => k.agama === a));
  const buka =
    jenis ||
    (terpilih?.agama ?? (!kosong || !agama.length ? SENDIRI : agama[0]));
  const tampil = Object.hasOwn(TAMPIL, isi.tampil ?? "")
    ? isi.tampil
    : "keduanya";
  const pilihTampil = (nilai) =>
    onUbah({ ...(kosong ? bawaan : isi), tampil: nilai });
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
      {buka !== SENDIRI && berarab && (
        <PilihTampil nilai={tampil} onPilih={pilihTampil} />
      )}
      {buka === SENDIRI ? (
        <TulisSendiri isi={isi} onUbah={onUbah} />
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
