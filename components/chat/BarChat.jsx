"use client";

import { ArrowLeft, EllipsisVertical, Info, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import FotoProfil from "@/components/admin/FotoProfil";
import { BAR_CHAT, IKON_BAR } from "./latar";

// Tiga titik yang bergantian naik
export const Titik = () => (
  <span aria-hidden="true" className="ml-1 inline-flex items-end gap-0.75">
    {[0, 0.16, 0.32].map((d) => (
      <i
        key={d}
        className="size-1.25 animate-ketik rounded-full bg-current"
        style={{ animationDelay: `${d}s` }}
      />
    ))}
  </span>
);

const PILIHAN =
  "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left font-semibold hover:bg-kabut focus-visible:outline-3 focus-visible:outline-ceri";

function MenuTitik({
  kosong,
  berkas,
  onPilih,
  onKosongkan,
  onUnduh,
  onHapusBerkas,
}) {
  const [buka, setBuka] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!buka) return;
    const luar = (e) => !ref.current?.contains(e.target) && setBuka(false);
    const tekan = (e) => e.key === "Escape" && setBuka(false);
    document.addEventListener("pointerdown", luar);
    document.addEventListener("keydown", tekan);
    return () => {
      document.removeEventListener("pointerdown", luar);
      document.removeEventListener("keydown", tekan);
    };
  }, [buka]);
  const jalankan = (aksi) => () => {
    setBuka(false);
    aksi();
  };
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Menu chat"
        aria-expanded={buka}
        onClick={() => setBuka(!buka)}
        className={IKON_BAR}
      >
        <EllipsisVertical aria-hidden="true" size={22} />
      </button>
      {buka && (
        <div className="absolute top-full right-0 z-20 mt-1.5 w-60 origin-top-right rounded-xl bg-white p-1.5 text-tinta shadow-[0_18px_40px_-16px_rgb(31_27_29/0.45)] motion-safe:animate-muncul">
          {kosong ? (
            <p className="px-3 py-2.5 text-redup">Belum ada pesan.</p>
          ) : (
            <>
              <button
                type="button"
                onClick={jalankan(onPilih)}
                className={PILIHAN}
              >
                Pilih pesan
              </button>
              {berkas > 0 && (
                <button
                  type="button"
                  onClick={jalankan(onUnduh)}
                  className={PILIHAN}
                >
                  Unduh semua file ({berkas})
                </button>
              )}
              {berkas > 0 && onHapusBerkas && (
                <button
                  type="button"
                  onClick={jalankan(onHapusBerkas)}
                  className={`text-ceri ${PILIHAN}`}
                >
                  Hapus semua file ({berkas})
                </button>
              )}
              <button
                type="button"
                onClick={jalankan(onKosongkan)}
                className={`text-ceri ${PILIHAN}`}
              >
                Hapus semua pesan
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// kontak: { nama, foto: [orang], online, status }. dipilih: jumlah pesan yang
// ditandai, atau null kalau tidak sedang memilih.
export default function BarChat({
  kembali,
  kontak,
  mengetik,
  tambahan,
  dipilih,
  kosong,
  berkas,
  onUnduh,
  onHapusBerkas,
  onInfo,
  onPilih,
  onBatal,
  onHapus,
  onKosongkan,
}) {
  const wadah = `flex shrink-0 items-center gap-1 px-2 py-2 max-lg:pt-[calc(0.5rem+env(safe-area-inset-top))] lg:px-3 ${BAR_CHAT}`;
  if (dipilih !== null)
    return (
      <div className={wadah}>
        <button
          type="button"
          aria-label="Batal memilih"
          onClick={onBatal}
          className={IKON_BAR}
        >
          <X aria-hidden="true" size={23} />
        </button>
        <p role="status" className="min-w-0 flex-1 text-lg font-bold">
          {dipilih ? `${dipilih} dipilih` : "Tekan pesan yang mau dihapus"}
        </p>
        <button
          type="button"
          aria-label="Hapus yang dipilih"
          disabled={!dipilih}
          onClick={onHapus}
          className={`disabled:opacity-40 ${IKON_BAR}`}
        >
          <Trash2 aria-hidden="true" size={21} />
        </button>
      </div>
    );
  return (
    <div className={wadah}>
      {kembali && (
        <Link
          href={kembali}
          aria-label="Kembali"
          className={`lg:hidden ${IKON_BAR}`}
        >
          <ArrowLeft aria-hidden="true" size={24} />
        </Link>
      )}
      <button
        type="button"
        onClick={onInfo}
        aria-label={`Info kontak ${kontak.nama}`}
        className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-1 text-left outline-offset-0 focus-visible:outline-3 focus-visible:outline-white"
      >
        <span className="relative shrink-0">
          <span className="flex -space-x-4">
            {kontak.foto.slice(0, 3).map((o, i) => (
              <FotoProfil
                key={i}
                pengguna={o}
                className="size-11 border-2 border-white/90 text-lg"
              />
            ))}
          </span>
          {kontak.online && (
            <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-white bg-[#2ecc71]" />
          )}
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-lg font-bold">
            {kontak.nama}
          </span>
          <span className="block truncate text-sm text-white/90">
            {mengetik ? (
              // Titiknya tidak ikut terpotong di layar sempit. Namanya sudah ada
              // di gelembung di bawah.
              <span className="flex italic">
                <span className="truncate">
                  {mengetik.replace(/^(.* )?sedang /, "")}
                </span>
                <span className="shrink-0">
                  <Titik />
                </span>
              </span>
            ) : (
              kontak.status
            )}
          </span>
        </span>
      </button>
      {tambahan}
      <button
        type="button"
        aria-label="Info kontak"
        onClick={onInfo}
        className={`max-sm:hidden ${IKON_BAR}`}
      >
        <Info aria-hidden="true" size={22} />
      </button>
      <MenuTitik
        kosong={kosong}
        berkas={berkas}
        onPilih={onPilih}
        onKosongkan={onKosongkan}
        onUnduh={onUnduh}
        onHapusBerkas={onHapusBerkas}
      />
    </div>
  );
}
