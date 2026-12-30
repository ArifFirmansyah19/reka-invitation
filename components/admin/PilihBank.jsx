"use client";

import { ChevronDown, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { BANK, KELOMPOK_BANK, logoBank } from "@/lib/bank";
import { Jendela } from "./Formulir";
import { KOLOM, gayaTombol } from "./gaya";

// Diambil sekali saja, lalu dipakai semua baris rekening
const KOSONG = { logo: {}, tambah: [], sembunyi: [] };
let permintaan;
const ambilDaftar = () =>
  (permintaan ??= fetch("/api/logo-bank")
    .then((r) => (r.ok ? r.json() : {}))
    .then((isi) => ({ ...KOSONG, ...isi }))
    .catch(() => KOSONG));

const Logo = ({ src, nama, className }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt={nama} loading="lazy" className={className} />
);

function Daftar({ nilai, isi: { logo, tambah, sembunyi }, onPilih, onTutup }) {
  const [cari, setCari] = useState("");
  const kata = cari.trim().toLowerCase();
  const cocok = [
    ...BANK.filter((b) => !sembunyi.includes(b.id)),
    ...tambah,
  ].filter(
    (b) => !kata || b.nama.toLowerCase().includes(kata) || b.pola?.test(cari),
  );
  return (
    <Jendela judul="Bank atau dompet digital" onTutup={onTutup}>
      <label className="relative mb-5 block">
        <span className="sr-only">Cari bank atau dompet</span>
        <Search
          aria-hidden="true"
          size={19}
          className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup"
        />
        <input
          type="search"
          value={cari}
          maxLength={40}
          onChange={(e) => setCari(e.target.value)}
          // Jendelanya ada di dalam formulir undangan, jangan sampai terkirim
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          placeholder="Cari, misalnya Jambi atau DANA"
          className={`${KOLOM} pl-11!`}
        />
      </label>
      {KELOMPOK_BANK.map(([jenis, nama]) => {
        const isi = cocok.filter((b) => b.jenis === jenis);
        return (
          isi.length > 0 && (
            <section key={jenis} className="mb-6">
              <h3 className="mb-2.5 font-bold">{nama}</h3>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {isi.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      aria-pressed={nilai === b.nama}
                      onClick={() => onPilih(b.nama)}
                      className={`grid h-18 w-full cursor-pointer place-items-center rounded-xl border bg-white p-2.5 text-center text-sm leading-tight font-semibold transition-colors hover:border-ceri active:scale-[0.97] lg:rounded ${nilai === b.nama ? "border-ceri ring-2 ring-ceri" : "border-garis"} ${FOKUS}`}
                    >
                      {logoBank(logo, b.nama) ? (
                        <Logo
                          src={logoBank(logo, b.nama)}
                          nama={b.nama}
                          className="max-h-10 max-w-full object-contain"
                        />
                      ) : (
                        b.nama
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
      {kata ? (
        <button
          type="button"
          onClick={() => onPilih(cari.trim())}
          className={`max-sm:w-full ${gayaTombol("garis")}`}
        >
          Pakai nama &ldquo;{cari.trim()}&rdquo;
        </button>
      ) : (
        <p className="text-redup">
          Tidak ada di sini? Tulis namanya di kolom cari, lalu pakai.
        </p>
      )}
    </Jendela>
  );
}

// Memilih bank atau dompet berlogo. Yang tidak ada di daftar bisa ditulis.
export default function PilihBank({ nilai, onPilih }) {
  const [buka, setBuka] = useState(false);
  const [isi, setIsi] = useState(KOSONG);
  useEffect(() => {
    let batal = false;
    ambilDaftar().then((baru) => !batal && setIsi(baru));
    return () => {
      batal = true;
    };
  }, []);
  const src = nilai && logoBank(isi.logo, nilai);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="font-semibold">Bank atau dompet digital</span>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Bank atau dompet digital: ${nilai || "belum dipilih"}`}
        onClick={() => setBuka(true)}
        className={`flex cursor-pointer items-center gap-3 text-left ${KOLOM}`}
      >
        {src && (
          <Logo
            src={src}
            nama=""
            className="h-7 w-16 shrink-0 object-contain object-left"
          />
        )}
        <span
          className={`min-w-0 flex-1 truncate ${nilai ? "" : "text-redup"}`}
        >
          {nilai || "Pilih dari daftar"}
        </span>
        <ChevronDown
          aria-hidden="true"
          size={20}
          className="shrink-0 text-redup"
        />
      </button>
      {buka && (
        <Daftar
          nilai={nilai}
          isi={isi}
          onPilih={(nama) => {
            onPilih(nama);
            setBuka(false);
          }}
          onTutup={() => setBuka(false)}
        />
      )}
    </div>
  );
}
