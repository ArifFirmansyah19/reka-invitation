import { KOLOM } from "./gaya";

export default function PilihLagu({ lagu, ...sisa }) {
  const kelompok = [...new Set(lagu.map((l) => l.kelompok))];
  return (
    <select className={KOLOM} {...sisa}>
      <option value="">Lagu cadangan Reka</option>
      {kelompok.map((k) => (
        <optgroup key={k} label={k}>
          {lagu
            .filter((l) => l.kelompok === k)
            .map((l) => (
              <option key={l.id} value={l.id}>
                {l.judul}
                {l.jenis === "youtube" ? " (YouTube)" : ""}
                {l.aktif ? "" : " (nonaktif)"}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}
