import { House } from "lucide-react";
import Link from "next/link";
import PasangAplikasi from "@/components/PasangAplikasi";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";

export const metadata = {
  title: "Pasang aplikasi Reka di HP",
  description: "Pasang Reka di layar HP tanpa lewat Play Store atau App Store.",
};

export default function HalamanAplikasi() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6 py-14">
      <Lambang className="size-20" />
      <h1 className="mt-8 text-[34px] leading-[1.1] font-bold tracking-[-0.035em] text-balance">
        Pasang Reka di HP
      </h1>
      <p className="mt-3 mb-8 text-lg text-redup">
        Ikonnya muncul di layar HP dan dibuka satu layar penuh. Tidak perlu Play
        Store atau App Store.
      </p>
      <PasangAplikasi />
      <Link href="/" className={`mt-8 self-start ${TAUTAN} ${FOKUS}`}>
        <House aria-hidden="true" size={18} />
        Home
      </Link>
    </main>
  );
}
