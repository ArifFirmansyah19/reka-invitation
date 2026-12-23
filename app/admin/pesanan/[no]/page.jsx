import { notFound } from "next/navigation";
import DetailPesanan from "@/components/admin/DetailPesanan";
import { ambilSatuPesanan } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";

export const metadata = { title: "Detail pesanan, Admin Reka" };

export default async function Halaman({ params }) {
  const { peran } = await wajibAdmin();
  const pesanan = await ambilSatuPesanan((await params).no);
  if (!pesanan) notFound();
  return <DetailPesanan p={pesanan} pemilik={peran === "pemilik"} />;
}
