import { FOKUS, pilihan } from "@/components/landing/gaya";

// Deretan tombol pilih satu. isi: { id: tulisan }
export default function Pilihan({ label, isi, nilai, onPilih, sembunyi }) {
  return (
    <div role="group" aria-label={label}>
      {!sembunyi && <p className="mb-2 font-semibold">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {Object.entries(isi).map(([id, nama]) => (
          <button
            key={id}
            type="button"
            aria-pressed={nilai === id}
            onClick={() => onPilih(id)}
            className={`${pilihan(nilai === id)} ${FOKUS}`}
          >
            {nama}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Geser({ label, nilai, maks = 100, onUbah }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-semibold">{label}</span>
      <input
        type="range"
        min={0}
        max={maks}
        value={nilai}
        onChange={(e) => onUbah(Number(e.target.value))}
        className="h-11 w-full cursor-pointer accent-ceri"
      />
    </label>
  );
}
