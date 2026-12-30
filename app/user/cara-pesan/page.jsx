import CaraPesan from "@/components/situs/CaraPesan";
import { bahanCaraPesan } from "@/lib/caraPesan";
import { fontTema } from "@/lib/font";

export const metadata = { title: "Cara pesan, Reka" };

export default async function Halaman() {
  return (
    <div className={fontTema}>
      <CaraPesan {...await bahanCaraPesan()} dalam />
    </div>
  );
}
