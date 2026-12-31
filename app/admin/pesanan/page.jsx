import { Kepala, TombolBuat } from "@/components/admin/Bagian";
import DaftarPesanan from "@/components/admin/DaftarPesanan";
import { ambilPesanan } from "@/lib/admin";

export const metadata = { title: "Pesanan, Admin Reka" };

export default async function Halaman({ searchParams }) {
  const { status } = await searchParams;
  return (
    <>
      <Kepala
        judul="Pesanan"
        aksiHp={false}
        aksi={<TombolBuat href="/admin/buat" />}
      />
      <DaftarPesanan
        key={String(status)}
        pesanan={await ambilPesanan()}
        awal={status}
      />
    </>
  );
}
