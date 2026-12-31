"use client";

import { X } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { gayaTombol } from "./gaya";

// sorot: bagian undangan yang ditampilkan pratinjau saat kolom ini diisi
export function Kolom({ label, ket, sorot, children, className = "" }) {
  return (
    <label
      data-sorot={sorot}
      className={`flex min-w-0 flex-col gap-1.5 ${className}`}
    >
      <span className="font-semibold">{label}</span>
      {children}
      {ket && <span className="text-sm text-redup">{ket}</span>}
    </label>
  );
}

export function Centang({ nama, label, ...sisa }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        name={nama}
        value="ya"
        className="size-5 shrink-0 accent-ceri"
        {...sisa}
      />
      {label}
    </label>
  );
}

function Kabar({ hasil }) {
  return (
    <p
      role="status"
      className={`font-semibold empty:hidden ${hasil?.galat ? "text-ceri" : "text-hijau-tua"}`}
    >
      {hasil?.galat ?? hasil?.pesan}
    </p>
  );
}

// Isian tidak dikosongkan kalau penyimpanan gagal. samping: [nama, tulisan]
// tombol kedua, terkirim sebagai isian bernama itu dengan nilai "ya".
export function FormAksi({
  aksi,
  tombol,
  samping,
  catatan,
  siapkan,
  onBerhasil,
  children,
  className = "",
  terkunci = false,
  proses = "Menyimpan",
}) {
  const [hasil, kirim, menunggu] = useActionState(async (lama, isi) => {
    const baru = await aksi(lama, isi);
    if (baru?.pesan) onBerhasil?.(baru);
    return baru;
  }, null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const isi = new FormData(e.currentTarget);
        const ditekan = e.nativeEvent.submitter;
        if (ditekan?.name) isi.set(ditekan.name, ditekan.value);
        siapkan?.(isi);
        startTransition(() => kirim(isi));
      }}
      className={className}
    >
      {children}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={menunggu || terkunci}
          className={`max-lg:w-full ${gayaTombol("utama")}`}
        >
          {menunggu ? proses : tombol}
        </button>
        {samping && (
          <button
            type="submit"
            name={samping[0]}
            // Simpan dulu boleh walau isinya belum lengkap
            formNoValidate
            value="ya"
            disabled={menunggu || terkunci}
            className={`max-lg:w-full ${gayaTombol("garis")}`}
          >
            {samping[1]}
          </button>
        )}
        <Kabar hasil={hasil} />
      </div>
      {catatan}
    </form>
  );
}

// Tombol tunggal. yakin berisi pertanyaan sebelum dijalankan.
export function TombolAksi({
  aksi,
  data,
  children,
  gaya = "garis",
  yakin,
  isian,
  label,
}) {
  const [hasil, kirim, menunggu] = useActionState(aksi, null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (yakin && !window.confirm(yakin)) return;
        const isi = new FormData(e.currentTarget);
        Object.entries(data).forEach(([k, v]) => isi.set(k, v));
        startTransition(() => kirim(isi));
      }}
      className="flex flex-wrap items-center gap-x-3 gap-y-2"
    >
      {isian}
      <button
        type="submit"
        disabled={menunggu}
        aria-label={label}
        title={label}
        className={gayaTombol(gaya)}
      >
        {children}
      </button>
      {/* Tombol gambar: hasilnya sudah terlihat di daftar, cukup dibacakan */}
      <div className={gaya === "ikon" && !hasil?.galat ? "sr-only" : ""}>
        <Kabar hasil={hasil} />
      </div>
    </form>
  );
}

export function Jendela({ judul, onTutup, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={judul}
      onCancel={(e) => {
        // Jendela di dalam jendela: yang ditutup hanya yang paling atas
        e.stopPropagation();
        e.preventDefault();
        onTutup();
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(680px,calc(100vw-24px))] max-w-none overflow-y-auto rounded-lg bg-white text-tinta backdrop:bg-tinta/45 backdrop:backdrop-blur-md max-sm:mb-0 max-sm:max-h-[92dvh] max-sm:w-full max-sm:rounded-t-3xl max-sm:rounded-b-none max-sm:motion-safe:animate-naik"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-garis bg-white py-3 pr-3 pl-5 max-sm:pt-5 max-sm:before:absolute max-sm:before:top-2 max-sm:before:left-1/2 max-sm:before:h-1 max-sm:before:w-10 max-sm:before:-translate-x-1/2 max-sm:before:rounded-full max-sm:before:bg-garis md:pl-7">
        <h2 className="text-xl font-bold tracking-[-0.02em]">{judul}</h2>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className={`grid size-11 cursor-pointer place-items-center rounded hover:bg-kabut ${FOKUS}`}
        >
          <X aria-hidden="true" size={22} />
        </button>
      </div>
      <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:p-7">
        {children}
      </div>
    </dialog>
  );
}
