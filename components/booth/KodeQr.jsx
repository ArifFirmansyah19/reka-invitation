import { buatQr } from "@/lib/qr";

// Kode QR hitam di atas putih, lengkap dengan tepi kosong yang wajib ada
export default function KodeQr({ tautan, label, className = "" }) {
  const m = buatQr(tautan);
  const n = m.length + 8;
  const jalur = m
    .flatMap((b, y) => b.map((g, x) => (g ? `M${x + 4} ${y + 4}h1v1h-1z` : "")))
    .join("");
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${n} ${n}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <path d={`M0 0h${n}v${n}H0z`} fill="#fff" />
      <path d={jalur} fill="#000" />
    </svg>
  );
}
