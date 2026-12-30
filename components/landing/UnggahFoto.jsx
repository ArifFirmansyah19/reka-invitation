"use client";

import { useState } from "react";
import { useKata } from "@/lib/bahasa";
import { FOTO_MAKS, posisiFoto, siapkanFoto } from "@/lib/foto";
import { FOKUS, TAUTAN } from "./gaya";
import Ringkas from "./Ringkas";

export default function UnggahFoto({ foto, geser, onFoto, onGeser }) {
  const kata = useKata();
  const [pesan, setPesan] = useState("");
  const [memproses, setMemproses] = useState(false);

  const unggah = async (e) => {
    const berkas = [...e.target.files].slice(0, FOTO_MAKS);
    e.target.value = "";
    if (!berkas.length) return;
    setPesan("");
    setMemproses(true);
    const hasil = await Promise.allSettled(berkas.map(siapkanFoto));
    const baru = hasil.flatMap((h) =>
      h.status === "fulfilled" ? [h.value] : [],
    );
    const gagal = hasil.find((h) => h.status === "rejected");
    if (baru.length) onFoto(baru);
    if (gagal) setPesan(gagal.reason.message);
    setMemproses(false);
  };

  const jadikanSampul = (i) =>
    onFoto([foto[i], ...foto.filter((_, urutan) => urutan !== i)]);

  return (
    <div className="flex flex-col gap-3 rounded max-lg:rounded-xl border-[1.5px] border-dashed border-tepi p-4 sm:col-span-2">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded max-lg:rounded-xl border-[1.5px] border-tinta px-5 font-bold max-sm:px-4 outline-offset-3 transition-colors hover:bg-tinta hover:text-white has-focus-visible:outline-3 has-focus-visible:outline-ceri">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M10 13V3M5.5 7L10 2.5 14.5 7M3 12v5h14v-5" />
          </svg>
          {memproses
            ? kata("Menyiapkan foto", "Preparing photos")
            : foto.length
              ? kata("Ganti foto", "Change photos")
              : kata("Unggah fotomu", "Upload your photos")}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={unggah}
            className="sr-only"
          />
        </label>
        {foto.length > 0 && (
          <button
            type="button"
            onClick={() => onFoto([])}
            className={`cursor-pointer ${TAUTAN} ${FOKUS}`}
          >
            {kata("Foto contoh", "Sample photos")}
          </button>
        )}
      </div>
      {foto.length > 0 && (
        <div className="-mx-4 flex [scrollbar-width:none] gap-3 overflow-x-auto px-4 py-1.5">
          {foto.map((f, i) => (
            <button
              key={f.url}
              type="button"
              aria-pressed={i === 0}
              aria-label={
                i === 0
                  ? "Foto 1, dipakai di sampul"
                  : `Jadikan foto ${i + 1} sampul`
              }
              onClick={() => jadikanSampul(i)}
              className={`size-14 shrink-0 cursor-pointer rounded-lg bg-cover ${i === 0 ? "ring-3 ring-ceri ring-offset-2" : ""} ${FOKUS}`}
              style={{
                backgroundImage: `url("${f.url}")`,
                backgroundPosition: posisiFoto(f, 40),
              }}
            />
          ))}
        </div>
      )}
      {foto.length > 0 && (
        <label className="flex items-center gap-4 font-semibold">
          {kata("Geser foto", "Move photo")}
          <input
            type="range"
            min="0"
            max="100"
            value={geser}
            onChange={(e) => onGeser(Number(e.target.value))}
            className="h-11 min-w-0 flex-1 accent-ceri"
          />
        </label>
      )}
      <p className="text-sm text-redup">
        <Ringkas
          hp={kata(
            foto.length > 1
              ? "Ketuk foto untuk dijadikan sampul."
              : `Sampai ${FOTO_MAKS} foto, tetap di HP kamu.`,
            foto.length > 1
              ? "Tap a photo to use it on the cover."
              : `Up to ${FOTO_MAKS} photos, they stay on your phone.`,
          )}
        >
          {kata(
            `Sampai ${FOTO_MAKS} foto. Fotonya tetap di perangkatmu, tidak dikirim ke mana pun.`,
            `Up to ${FOTO_MAKS} photos. They stay on your device and are not sent anywhere.`,
          )}
        </Ringkas>
      </p>
      <p role="alert" className="font-semibold text-ceri empty:hidden">
        {pesan}
      </p>
    </div>
  );
}
