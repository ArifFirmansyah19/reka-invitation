import { notFound } from "next/navigation";
import LembarInvoice, {
  tulisCaraBayar,
} from "@/components/admin/LembarInvoice";
import TombolCetak from "@/components/admin/TombolCetak";
import { ambilSatuPesanan } from "@/lib/admin";
import { wajibMasuk } from "@/lib/akun";
import {
  ambilCheckout,
  ambilRekening,
  ambilSatuSaya,
  ambilUndanganSaya,
  dbSaya,
  invoiceSaya,
} from "@/lib/pengguna";

export async function generateMetadata({ params }) {
  return { title: `Invoice ${(await params).no}, Reka Invitation` };
}

// Pengguna hanya bisa membuka invoice pesanannya sendiri
async function cari(no, peran) {
  if (peran !== "pengguna") return ambilSatuPesanan(no);
  const milik = (await ambilUndanganSaya()).find((u) => String(u.nomor) === no);
  if (!milik) return null;
  return invoiceSaya(
    ...(await Promise.all([ambilSatuSaya(milik.id), ambilCheckout(milik.id)])),
  );
}

export default async function Invoice({ params }) {
  const { no } = await params;
  const { peran } = await wajibMasuk(`/invoice/${encodeURIComponent(no)}`);
  const [p, rekening, atur] = await Promise.all([
    cari(no, peran),
    ambilRekening(),
    dbSaya("pengaturan?select=cara_bayar"),
  ]);
  if (!p) notFound();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10 print:max-w-none print:p-0">
      <div className="mb-10 print:hidden">
        <TombolCetak />
      </div>
      <LembarInvoice
        p={p}
        caraBayar={tulisCaraBayar(rekening, atur.data?.[0]?.cara_bayar)}
      />
    </main>
  );
}
