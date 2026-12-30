"use client";

import { useRef, useState } from "react";
import { FormAksi, Jendela } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { NILAI, isiPesan, pesanBawaan } from "@/lib/pesanTamu";
import { simpanPesan } from "./aksi";

// Kata ucapan untuk semua tamu. Nilai di dalam kurung kurawal diganti sendiri.
export default function UbahPesan({
  u,
  awal,
  alamat,
  contoh = "Om Hani dan Bu Andini",
  onSimpan,
  onTutup,
}) {
  const [pesan, setPesan] = useState(awal);
  const kolom = useRef(null);
  const sisipkan = (kode) => {
    const k = kolom.current;
    if (pesan.length + kode.length > 1500) return;
    k.setRangeText(kode, k.selectionStart, k.selectionEnd, "end");
    setPesan(k.value);
    k.focus();
  };
  return (
    <Jendela judul="Isi pesan" onTutup={onTutup}>
      <FormAksi
        aksi={simpanPesan}
        tombol="Simpan pesan"
        onBerhasil={() => onSimpan(pesan.trim())}
      >
        <input type="hidden" name="id" value={u.id} />
        <textarea
          ref={kolom}
          name="pesan"
          aria-label="Isi pesan"
          rows={11}
          required
          maxLength={1500}
          value={pesan}
          onChange={(e) => setPesan(e.target.value)}
          className={KOLOM}
        />
        <p className="mt-4 mb-2 font-semibold">
          Nilai otomatis, tekan untuk memasang
        </p>
        <div className="grid grid-cols-2 gap-2">
          {NILAI.map(([kode, ket]) => (
            <button
              key={kode}
              type="button"
              onClick={() => sisipkan(kode)}
              className={`cursor-pointer rounded-xl bg-kabut px-3 py-2.5 text-left leading-tight transition-colors hover:bg-ceri-muda active:scale-[0.98] lg:rounded ${FOKUS}`}
            >
              <span className="block font-bold text-ceri">{kode}</span>
              <span className="block text-sm text-redup">{ket}</span>
            </button>
          ))}
        </div>
        <p className="mt-5 mb-2 font-semibold">Yang diterima tamu</p>
        <p className="rounded-xl rounded-tl-none bg-hijau-muda p-4 text-[15px] whitespace-pre-line wrap-anywhere">
          {isiPesan(pesan, { u, alamat, nama: contoh })}
        </p>
        <button
          type="button"
          onClick={() => setPesan(pesanBawaan())}
          className={`mt-4 ${gayaTombol("teks")}`}
        >
          Pakai pesan bawaan
        </button>
      </FormAksi>
    </Jendela>
  );
}
