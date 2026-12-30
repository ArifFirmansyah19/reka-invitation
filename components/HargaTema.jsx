"use client";

import { useKata } from "@/lib/bahasa";
import { tanggalPendek } from "@/lib/harga";
import { rupiah } from "@/lib/paket";

// Kelas buatan admin yang lain memakai warna netral
const WARNA = {
  basic: "bg-garis text-tinta",
  classic: "bg-hijau-lembut text-hijau-gelap",
  premium: "bg-ceri-tua text-white",
  luxury: "bg-kuning-gelap text-kuning-lembut",
};

export const LabelKelas = ({ kelas, className = "" }) => (
  <span
    className={`inline-block rounded px-2 py-0.5 text-sm leading-snug font-bold ${WARNA[kelas.id] ?? "bg-garis text-tinta"} ${className}`}
  >
    {kelas.nama}
  </span>
);

// Harga normal dicoret kalau sedang ada promo. susun menaruhnya di baris
// sendiri, untuk harga yang tulisannya besar.
export const HargaCoret = ({ normal, harga, className = "", redup, susun }) => (
  <span className={`whitespace-nowrap ${className}`}>
    {harga < normal && (
      <s
        className={`font-normal ${susun ? "block text-[17px] leading-snug tracking-normal" : "mr-1.5 text-[0.82em]"} ${redup ?? "text-redup"}`}
      >
        <span className="sr-only">Harga normal </span>
        {rupiah(normal)}
      </s>
    )}
    <strong className="font-[inherit]">{rupiah(harga)}</strong>
  </span>
);

// segera: temanya masih dibuat, jadi harganya belum ditampilkan
export default function HargaTema({
  tarif,
  segera,
  lengkap,
  redup,
  className = "",
}) {
  const kata = useKata();
  if (segera)
    return (
      <p className={className}>
        <span className="inline-block rounded bg-kuning px-2 py-0.5 text-sm leading-snug font-bold text-tinta">
          {kata("Segera hadir", "Coming soon")}
        </span>
      </p>
    );
  if (!tarif) return null;
  return (
    <div className={className}>
      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <LabelKelas kelas={tarif.kelas} />
        <HargaCoret {...tarif} redup={redup} className="font-bold" />
      </p>
      {lengkap && tarif.promo && (
        <p className="mt-1.5 font-semibold text-ceri">
          Promo {tarif.promo.nama}, sampai {tanggalPendek(tarif.promo.selesai)}
        </p>
      )}
    </div>
  );
}
