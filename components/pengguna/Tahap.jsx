import {
  Check,
  ClipboardList,
  LayoutTemplate,
  PencilLine,
  Radio,
  Send,
  ShoppingCart,
  Wallet,
  X,
} from "lucide-react";

const IKON = {
  Isi: ClipboardList,
  Edit: PencilLine,
  Checkout: ShoppingCart,
  Bayar: Wallet,
  Disusun: LayoutTemplate,
  Tayang: Radio,
  Sebar: Send,
};

// Perjalanan satu undangan dari kosong sampai disebar, sama di halaman
// undangan, Checkout, dan pembayaran. ditolak: bukti bayarnya ditolak. Isinya dari jejak() di langkah.js.
export default function Tahap({
  nama,
  selesai,
  kini,
  ditolak = false,
  className = "",
}) {
  return (
    <ol className={`flex ${className}`}>
      {nama.map((n, i) => {
        const Ikon = IKON[n];
        const ini = i === kini;
        const beres = selesai[i];
        return (
          <li
            key={n}
            aria-current={ini ? "step" : undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center"
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute top-4.5 right-1/2 h-0.5 w-full -translate-y-1/2 lg:top-5.5 ${selesai[i - 1] ? "bg-hijau" : "bg-garis"}`}
              />
            )}
            <span
              className={`relative z-10 grid size-9 place-items-center rounded-full lg:size-11 ${ini ? "bg-ceri text-white ring-4 ring-ceri-muda" : beres ? "bg-hijau text-white" : "border-[1.5px] border-garis bg-white text-redup"}`}
            >
              {ini && ditolak ? (
                <X aria-hidden="true" size={20} strokeWidth={3} />
              ) : beres && !ini ? (
                <Check aria-hidden="true" size={19} strokeWidth={3} />
              ) : (
                <Ikon aria-hidden="true" size={19} />
              )}
            </span>
            {/* Layar yang sangat sempit cukup nama langkah yang sekarang */}
            <span
              className={`text-[13px] leading-tight whitespace-nowrap sm:text-base ${ini ? "font-bold" : `max-[359px]:sr-only ${beres ? "font-semibold" : "text-redup"}`}`}
            >
              {ini && ditolak ? "Ditolak" : n}
              {beres && <span className="sr-only">, sudah selesai</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
