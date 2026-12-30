"use client";

import { useKata } from "@/lib/bahasa";
import Sampul from "./Sampul";

// Sampul kecil semua tema yang siap dipakai, bisa digeser ke samping
export default function PilihTema({ daftar, dipilih, pasangan, onPilih }) {
  const kata = useKata();
  return (
    <fieldset data-tutor="pilih-tema" className="mt-8 min-w-0">
      <legend className="font-semibold">
        {kata("Pilih tema", "Pick a theme")}
      </legend>
      <div className="-mx-5 mt-1 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pt-2 pb-3 [scrollbar-width:none] md:-mx-10 md:scroll-px-10 md:px-10 lg:-mx-2 lg:scroll-px-2 lg:px-2 lg:[scrollbar-width:thin]">
        {daftar.map((t) => (
          <label
            key={t.id}
            className="group relative w-20 shrink-0 cursor-pointer snap-start text-center"
          >
            <input
              type="radio"
              name="demo-tema"
              value={t.id}
              checked={t.id === dipilih}
              onChange={() => onPilih(t.id)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="block overflow-hidden rounded-md ring-ceri ring-offset-[3px] transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1 peer-checked:ring-3 peer-focus-visible:ring-3 peer-focus-visible:ring-tinta"
            >
              <Sampul
                tema={t}
                wanita={pasangan.wanita}
                pria={pasangan.pria}
                tanggal={pasangan.tanggal}
                foto={pasangan.foto}
              />
            </span>
            <span className="mt-2.5 block text-sm leading-tight font-medium peer-checked:font-bold peer-checked:text-ceri">
              {t.nama}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
