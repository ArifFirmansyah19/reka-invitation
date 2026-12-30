// Batas paket Supabase, dicek 30 Desember 2026 di supabase.com/pricing.
// Angka yang dipakai menghitung ada di database (app_private.hitung_penggunaan).
export const PAKET_SUPABASE = {
  free: {
    nama: "Free",
    harga: "Gratis",
    isi: ["Database 500 MB", "File 1 GB", "50.000 akun aktif sebulan"],
  },
  pro: {
    nama: "Pro",
    harga: "Mulai $25 per bulan",
    isi: ["Database 8 GB", "File 100 GB", "100.000 akun aktif sebulan"],
  },
};

export const WASPADA = 80;
export const GAWAT = 95;

const koma = (n, angka) =>
  n.toLocaleString("id-ID", { maximumFractionDigits: angka });

// Hitungan 1000, sama dengan cara paketnya ditulis
export function tulisBesar(b) {
  if (b >= 1e9) return `${koma(b / 1e9, 2)} GB`;
  if (b >= 1e6) return `${koma(b / 1e6, 1)} MB`;
  return b > 0 ? `${koma(Math.max(1, b / 1e3), 0)} KB` : "0 KB";
}
