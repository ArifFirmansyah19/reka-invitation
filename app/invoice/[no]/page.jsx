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
  const milik = (await ambilUndanganSaya({ dihapus: true })).find(
    (u) => String(u.nomor) === no,
  );
  if (!milik) return null;
  return invoiceSaya(
    ...(await Promise.all([
      ambilSatuSaya(milik.id, true),
      ambilCheckout(milik.id),
    ])),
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
    <main className="min-h-dvh bg-kabut px-4 py-8 [--meja:var(--color-kabut)] md:py-12 print:min-h-0 print:bg-white print:p-0">
      <style>{`@page{size:A4;margin:14mm}`}</style>
      <div className="mb-8 flex justify-center print:hidden">
        <TombolCetak />
      </div>
      <LembarInvoice
        p={p}
        caraBayar={tulisCaraBayar(rekening, atur.data?.[0]?.cara_bayar)}
      />
    </main>
  );
}
