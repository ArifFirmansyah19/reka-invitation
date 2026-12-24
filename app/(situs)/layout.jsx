import { PenyediaMusik } from "@/components/Musik";

// Halaman umum Reka. Lagunya diputar di sini, jadi tidak terputus saat pindah
// ke detail tema, RekaBooth, atau halaman lain di folder ini. Demo undangan
// dan halaman masuk ada di luar folder ini, jadi lagunya berhenti di sana.
export default function LayoutSitus({ children }) {
  return <PenyediaMusik>{children}</PenyediaMusik>;
}
