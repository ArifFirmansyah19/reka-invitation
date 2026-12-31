import { Mic } from "lucide-react";
import PilihTambahan from "@/components/pengguna/PilihTambahan";

export const metadata = { title: "RekaVoice, Reka" };

export default function Halaman() {
  return <PilihTambahan nama="RekaVoice" jalur="suara" Ikon={Mic} />;
}
