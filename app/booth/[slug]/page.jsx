import Link from "next/link";
import BoothTamu from "@/components/booth/BoothTamu";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { fontTema } from "@/lib/font";
import { gabungBingkai } from "@/lib/katalog";
import { ALAMAT_DRIVE, db } from "@/lib/supabase";

export const metadata = { title: "RekaBooth", robots: { index: false } };

// Dibuka tamu dari undangan, misalnya /booth/naya-raka?untuk=Om+Hani
export default async function Halaman({ params, searchParams }) {
  const { slug } = await params;
  const { untuk } = await searchParams;
  const { data, kode } = /^[a-z0-9-]{3,60}$/.test(slug)
    ? await db("rpc/buka_booth", { metode: "POST", isi: { p_slug: slug } })
    : {};
  if (kode) throw new Error("RekaBooth belum bisa dibuka");
  const semua = (data?.semua ?? []).map(gabungBingkai).filter(Boolean);
  if (!semua.length)
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
        <Lambang className="size-14" />
        <h1 className="text-3xl font-bold tracking-[-0.03em]">
          RekaBooth ini belum dibuka
        </h1>
        <p className="text-redup">
          Coba lagi nanti, atau tanyakan ke yang mengundangmu.
        </p>
        <Link href="/" className={`${TAUTAN} ${FOKUS}`}>
          Buka Reka
        </Link>
      </main>
    );
  return (
    <div className={fontTema}>
      <BoothTamu
        semua={semua}
        tulisan={data.tulisan}
        wanita={data.wanita}
        pria={data.pria}
        tanggal={data.tanggal_acara}
        slug={slug}
        tamu={typeof untuk === "string" ? untuk.trim().slice(0, 60) : ""}
        alamatKirim={ALAMAT_DRIVE}
      />
    </div>
  );
}
