import { Check, CheckCheck } from "lucide-react";

// Satu: terkirim, yang dituju sedang tidak membuka Reka. Dua: sudah sampai.
// Dua biru: sudah dibaca. gelap: dipakai di atas gelembung merah.
export default function Centang({ sampai, dibaca, gelap, className = "" }) {
  const Tanda = sampai || dibaca ? CheckCheck : Check;
  return (
    <>
      <Tanda
        aria-hidden="true"
        size={17}
        strokeWidth={2.4}
        className={`shrink-0 transition-colors ${dibaca ? (gelap ? "text-[#8fdcff]" : "text-[#1184d8]") : gelap ? "text-white/80" : "text-redup"} ${className}`}
      />
      <span className="sr-only">
        {dibaca ? "sudah dibaca" : sampai ? "sudah sampai" : "terkirim"}
      </span>
    </>
  );
}
