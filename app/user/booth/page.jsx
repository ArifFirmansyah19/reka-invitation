import { Aperture } from "lucide-react";
import PilihTambahan from "@/components/pengguna/PilihTambahan";

export const metadata = { title: "RekaBooth, Reka" };

export default function Halaman() {
  return <PilihTambahan nama="RekaBooth" jalur="booth" Ikon={Aperture} />;
}
