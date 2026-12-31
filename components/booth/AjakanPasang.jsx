import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";

export const TombolKembali = ({ href, className = "" }) => (
  <Link href={href} className={`${className} ${TAUTAN} ${FOKUS}`}>
    <ArrowLeft aria-hidden="true" size={18} />
    Kembali
  </Link>
);

// Kartu di ujung halaman coba. Yang sudah dipasang cukup tombol kembali.
export default function AjakanPasang({ href, terpasang, tombol, children }) {
  return (
    <section className="rounded-2xl bg-white p-5 text-center text-tinta">
      <p className="text-xl leading-tight font-bold tracking-[-0.02em] text-balance">
        {terpasang ? "Seperti inilah yang dilihat tamumu" : "Suka hasilnya?"}
      </p>
      <p className="mx-auto mt-1 max-w-[36ch] text-pretty text-redup">
        {children}
      </p>
      <Link href={href} className={`mt-4 w-full ${gayaTombol("utama")}`}>
        {terpasang ? "Kembali ke pengaturan" : tombol}
        {!terpasang && <ArrowRight aria-hidden="true" size={19} />}
      </Link>
    </section>
  );
}
