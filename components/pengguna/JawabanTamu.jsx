"use client";

import { Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { Angka, Kosong } from "@/components/admin/Bagian";
import { DAFTAR, gayaTombol } from "@/components/admin/gaya";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { hapusUcapanSaya } from "./aksi";

const SARING = [
  ["semua", "Semua", () => true],
  ["hadir", "Hadir", (x) => x.hadir],
  ["tidak", "Belum bisa", (x) => !x.hadir],
  ["ucapan", "Ada ucapan", (x) => x.pesan],
];

// Jawaban hadir dan ucapan yang ditulis tamu di undangan
export default function JawabanTamu({ ucapan, ringkas }) {
  const [saring, setSaring] = useState("semua");
  const [cari, setCari] = useState("");
  const [kabar, setKabar] = useState("");
  const kata = cari.trim().toLowerCase();
  const cocok = SARING.find(([id]) => id === saring)[2];
  const hasil = ucapan.filter(
    (x) => cocok(x) && `${x.nama} ${x.pesan}`.toLowerCase().includes(kata),
  );
  const hapus = async (x) => {
    if (
      !window.confirm(
        `Hapus jawaban dari ${x.nama}? Ucapannya juga hilang dari undangan.`,
      )
    )
      return;
    const isi = new FormData();
    isi.set("id", x.id);
    const jawab = await hapusUcapanSaya(null, isi).catch(() => ({
      galat: "Belum terhapus. Cek internet, lalu coba lagi.",
    }));
    setKabar(jawab.galat ?? jawab.pesan);
  };

  return (
    <div className="lg:max-w-3xl">
      <dl className="mb-6 grid grid-cols-3 gap-x-5 max-lg:rounded-2xl max-lg:bg-white max-lg:p-4 max-lg:*:border-0 max-lg:*:pt-0">
        <Angka nama="akan hadir">{ringkas.hadir}</Angka>
        <Angka nama="belum bisa">{ringkas.jawaban - ringkas.hadir}</Angka>
        <Angka nama="kali dibuka">{ringkas.dibuka}</Angka>
      </dl>
      <p role="status" className="mb-3 font-semibold empty:hidden">
        {kabar}
      </p>
      {ucapan.length === 0 ? (
        <Kosong>
          Belum ada tamu yang menjawab. Jawaban dan ucapan mereka akan muncul di
          sini.
        </Kosong>
      ) : (
        <>
          <label className="relative mb-3 block">
            <span className="sr-only">Cari jawaban</span>
            <Search
              aria-hidden="true"
              size={19}
              className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup"
            />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama atau isi ucapan"
              className={`h-12 w-full rounded border-[1.5px] border-tepi bg-white pr-3 pl-11 placeholder:text-redup max-lg:rounded-full max-lg:border ${FOKUS}`}
            />
          </label>
          <div className="mb-4 flex flex-wrap gap-2">
            {SARING.map(([id, nama, uji]) => (
              <button
                key={id}
                type="button"
                aria-pressed={saring === id}
                onClick={() => setSaring(id)}
                className={`min-h-11 max-lg:rounded-full max-lg:border ${pilihan(saring === id)} ${FOKUS}`}
              >
                {nama} ({ucapan.filter(uji).length})
              </button>
            ))}
          </div>
          {hasil.length === 0 && <Kosong>Tidak ada yang cocok.</Kosong>}
          <ul className={hasil.length ? DAFTAR : ""}>
            {hasil.map((x) => (
              <li
                key={x.id}
                className="flex items-start gap-2 border-b border-garis py-3.5"
              >
                <div className="mr-auto min-w-0 wrap-anywhere">
                  <p>
                    <strong>{x.nama}</strong>
                    <span className={x.hadir ? "text-[#1F7A43]" : "text-redup"}>
                      {" "}
                      {x.hadir ? "hadir" : "belum bisa"}
                    </span>
                  </p>
                  {x.pesan && <p className="mt-0.5">{x.pesan}</p>}
                  <p className="mt-0.5 text-sm text-redup">
                    {uraiTanggal(hariJakarta(x.dibuat_pada)).pendek}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Hapus jawaban ${x.nama}`}
                  title="Hapus"
                  onClick={() => hapus(x)}
                  className={gayaTombol("ikon")}
                >
                  <Trash2 aria-hidden="true" size={19} className="text-ceri" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
