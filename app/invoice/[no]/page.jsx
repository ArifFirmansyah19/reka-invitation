import { notFound } from "next/navigation";
import LembarInvoice from "@/components/admin/LembarInvoice";
import TombolCetak from "@/components/admin/TombolCetak";
import { ambilPengaturan, ambilSatuPesanan } from "@/lib/admin";

export async function generateMetadata({ params }) {
  return { title: `Invoice ${(await params).no}, Reka Invitation` };
}

export default async function Invoice({ params }) {
  const { no } = await params;
  const [p, atur] = await Promise.all([
    ambilSatuPesanan(no),
    ambilPengaturan(),
  ]);
  if (!p) notFound();
  return (
    <main className="mx-auto max-w-2xl px-6 py-10 print:max-w-none print:p-0">
      <div className="mb-10 print:hidden">
        <TombolCetak />
      </div>
      <LembarInvoice p={p} caraBayar={atur.cara_bayar} />
    </main>
  );
}
