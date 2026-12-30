import { Mail } from "lucide-react";

const KAPSUL =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.5px] border-current px-6 text-[17px] leading-none font-bold transition-colors duration-200";

// Tombol "Buka undangan" di semua sampul: kapsul bergaris dengan ikon amplop.
// Warnanya mengikuti tema. Beri href kalau tujuannya halaman lain, atau
// sebagai="span" kalau sudah berada di dalam tombol.
export default function TombolBuka({
  sebagai: Wadah = "button",
  className = "",
  teks = "Buka undangan",
  ...lain
}) {
  return (
    <Wadah
      {...(Wadah === "button" && { type: "button" })}
      className={`${KAPSUL} hover:bg-current/15 ${className}`}
      {...lain}
    >
      <Mail aria-hidden="true" size={20} className="shrink-0" />
      {teks}
    </Wadah>
  );
}

// Nama tamu di atas tombol. Nama yang panjang dikecilkan, tidak dipotong.
export function KepadaTamu({ tamu, warna }) {
  const panjang = tamu.length > 26;
  return (
    <p className="max-w-[88vw]">
      <span className="block text-[15px] leading-tight">Kepada Yth.</span>
      <span
        className={`block leading-[1.2] font-bold text-balance wrap-anywhere ${panjang ? "text-[min(17px,4.6vw)]" : "text-[min(22px,5.9vw)]"}`}
        style={{ color: warna }}
      >
        {tamu}
      </span>
    </p>
  );
}
