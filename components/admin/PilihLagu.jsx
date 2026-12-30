import { KOLOM } from "./gaya";

// Lagu terhapus hanya muncul kalau sedang terpilih, supaya tidak ikut berganti
// ikut diisi nilai pilihan "Lagu bawaan tema" kalau boleh dipilih.
export default function PilihLagu({ lagu: semua, ikut, ...sisa }) {
  const lagu = semua.filter(
    (l) => !l.dihapus_pada || l.id === (sisa.value ?? sisa.defaultValue),
  );
  const kelompok = [...new Set(lagu.map((l) => l.kelompok))];
  return (
    <select className={KOLOM} {...sisa}>
      {ikut && <option value={ikut}>Lagu bawaan tema</option>}
      <option value="">Lagu cadangan Reka</option>
      {kelompok.map((k) => (
        <optgroup key={k} label={k}>
          {lagu
            .filter((l) => l.kelompok === k)
            .map((l) => (
              <option key={l.id} value={l.id}>
                {l.judul}
                {l.jenis === "youtube" ? " (YouTube)" : ""}
                {l.dihapus_pada ? " (dihapus)" : l.aktif ? "" : " (nonaktif)"}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}
