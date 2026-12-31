import { Camera } from "lucide-react";
import PilihTambahan from "@/components/pengguna/PilihTambahan";

export const metadata = { title: "GaleryManten, Reka" };

export default function Halaman() {
  return <PilihTambahan nama="GaleryManten" jalur="galeri" Ikon={Camera} />;
}
