import { Plus } from "lucide-react";
import { gayaTombol } from "./gaya";

// Di HP cukup "Tambah" di bar atas, karena judul halamannya sudah menjelaskan
export default function TombolTambah({ apa, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`gap-1.5 max-lg:min-h-11! max-lg:rounded-full! max-lg:px-4! ${gayaTombol("utama")}`}
    >
      <Plus aria-hidden="true" size={20} className="lg:hidden" />
      <span>
        Tambah<span className="max-lg:sr-only"> {apa}</span>
      </span>
    </button>
  );
}
