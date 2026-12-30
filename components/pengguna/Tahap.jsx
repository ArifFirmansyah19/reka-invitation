import { Check } from "lucide-react";

const NAMA = ["Pesanan", "Pembayaran", "Selesai"];

// Tiga tahap checkout. kini: tahap yang sedang dibuka, mulai dari 0.
export default function Tahap({ kini }) {
  return (
    <ol className="mx-auto mb-5 grid max-w-md grid-cols-3 lg:mx-0 lg:mb-8">
      {NAMA.map((nama, i) => {
        const beres = i < kini || kini === 2;
        return (
          <li
            key={nama}
            aria-current={i === kini ? "step" : undefined}
            className="relative flex flex-col items-center gap-1 text-center"
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute top-3.5 right-1/2 h-0.5 w-full ${i <= kini ? "bg-hijau" : "bg-garis"}`}
              />
            )}
            <span
              className={`relative z-10 grid size-7.5 place-items-center rounded-full text-sm font-bold ${beres ? "bg-hijau text-white" : i === kini ? "bg-ceri text-white" : "border-[1.5px] border-tepi bg-white text-redup"}`}
            >
              {beres ? (
                <Check aria-hidden="true" size={16} strokeWidth={3.2} />
              ) : (
                i + 1
              )}
            </span>
            <span className={`text-sm ${i === kini ? "font-bold" : ""}`}>
              {nama}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
