import Link from "next/link";
import { Kepala } from "@/components/admin/Bagian";
import DaftarPesanan from "@/components/admin/DaftarPesanan";
import { gayaTombol } from "@/components/admin/gaya";
import { ambilPesanan } from "@/lib/admin";

export const metadata = { title: "Pesanan, Admin Reka" };

export default async function Halaman({ searchParams }) {
  const { status } = await searchParams;
  return (
    <>
      <Kepala
        judul="Pesanan"
        aksiHp={false}
        aksi={
          <Link href="/admin/buat" className={gayaTombol("utama")}>
            Buat undangan
          </Link>
        }
      />
      <DaftarPesanan
        key={String(status)}
        pesanan={await ambilPesanan()}
        awal={status}
      />
    </>
  );
}
