"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { HargaCoret, LabelKelas } from "@/components/HargaTema";
import { Jendela } from "@/components/admin/Formulir";
import Sampul from "@/components/landing/Sampul";
import { FOKUS } from "@/components/landing/gaya";
import DaftarTema from "@/components/studio/DaftarTema";
import { warnai } from "@/lib/palet";

// Tema yang dipakai beserta gambar, kelas, dan harganya. Ditekan untuk melihat
// semua tema.
export default function PilihTema({ tema, dipilih, warna, pasangan, onPilih }) {
  const [buka, setBuka] = useState(false);
  const t = tema.find((x) => x.id === dipilih) ?? tema[0];
  return (
    <div className="min-w-0">
      <p className="mb-1.5 font-semibold">Tema</p>
      <input type="hidden" name="tema_id" value={t.id} />
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Tema ${t.nama}, ganti tema`}
        onClick={() => setBuka(true)}
        className={`flex w-full cursor-pointer items-center gap-4 rounded-xl border border-tepi bg-white p-2.5 text-left transition-colors hover:border-tinta lg:rounded ${FOKUS}`}
      >
        <span
          aria-hidden="true"
          className="block w-23 shrink-0 overflow-hidden rounded-lg"
        >
          <Sampul tema={warnai(t, warna)} lubang={t.gelap} {...pasangan} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xl leading-tight font-bold tracking-[-0.02em]">
            {t.nama}
          </span>
          {t.tarif && (
            <span className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <LabelKelas kelas={t.tarif.kelas} />
              <HargaCoret {...t.tarif} className="font-bold" />
            </span>
          )}
          {t.tarif?.kelas.batas_foto && (
            <span className="mt-1.5 block text-sm text-redup">
              Galeri {t.tarif.kelas.batas_foto} foto
            </span>
          )}
          <span className="mt-2 inline-flex items-center gap-0.5 font-semibold text-ceri">
            Ganti tema
            <ChevronRight aria-hidden="true" size={18} />
          </span>
        </span>
      </button>
      {buka && (
        <Jendela judul="Pilih tema" onTutup={() => setBuka(false)}>
          <DaftarTema
            tema={tema}
            dipilih={t.id}
            warna={warna}
            pasangan={pasangan}
            onPilih={(id) => {
              onPilih(id);
              setBuka(false);
            }}
          />
        </Jendela>
      )}
    </div>
  );
}
