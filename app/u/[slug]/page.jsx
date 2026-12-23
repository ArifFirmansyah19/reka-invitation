import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import Penghitung from "@/components/undangan/Penghitung";
import Undangan from "@/components/undangan/Undangan";
import { fontTema } from "@/lib/font";
import { ambilKontak } from "@/lib/katalog";
import { FOTO_ISI } from "@/lib/isian";
import { ALAMAT_DRIVE, alamatBerkas, db } from "@/lib/supabase";
import { uraiTanggal } from "@/lib/tanggal";
import { susunUndangan } from "@/lib/undangan";

const buka = cache(async (slug) => {
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) return null;
  const { data, kode } = await db("rpc/buka_undangan", {
    metode: "POST",
    isi: { p_slug: slug },
  });
  // Gangguan sebentar jangan sampai terbaca sebagai undangan yang tidak ada
  if (kode) throw new Error("Undangan belum bisa dibuka");
  return data;
});

export async function generateMetadata({ params }) {
  const u = await buka((await params).slug);
  if (!u) return { title: "Undangan tidak ditemukan" };
  // Foto pasangan jadi gambar pratinjau link di WhatsApp
  const foto = u.isi?.foto?.utama?.url;
  return {
    title: `Undangan ${u.wanita} & ${u.pria}`,
    description: u.tanggal_acara
      ? `Kami mengundangmu ke pernikahan kami, ${uraiTanggal(u.tanggal_acara).panjang}.`
      : undefined,
    robots: { index: false },
    ...(FOTO_ISI.test(foto) && {
      openGraph: {
        type: "website",
        siteName: "Undangan pernikahan",
        locale: "id_ID",
        images: [alamatBerkas("undangan", foto)],
      },
    }),
  };
}

// Undangan asli. Nama tamu dari link, misalnya /u/naya-raka?untuk=Om+Hendra
export default async function HalamanUndangan({ params, searchParams }) {
  const { slug } = await params;
  const { untuk } = await searchParams;
  const baris = await buka(slug);
  if (!baris) notFound();

  if (baris.habis)
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
        <Lambang className="size-14" />
        <h1 className="text-3xl font-bold tracking-[-0.03em]">
          Undangan {baris.wanita} &amp; {baris.pria} sudah selesai tayang
        </h1>
        <p className="text-redup">
          Terima kasih sudah jadi bagian dari hari bahagia mereka.
        </p>
        <Link href="/" className={`${TAUTAN} ${FOKUS}`}>
          Buka Reka
        </Link>
      </main>
    );

  const undangan = susunUndangan(baris);
  if (!undangan) notFound();
  // Kalau tambahannya gagal dibaca, undangannya tetap tampil
  const { data: tambahan } = await db("rpc/tambahan_undangan", {
    metode: "POST",
    isi: { p_slug: slug },
  });
  const tamu = typeof untuk === "string" ? untuk.trim().slice(0, 60) : "";
  return (
    <div className={fontTema}>
      <Undangan
        tema={undangan.tema}
        data={undangan.data}
        tamu={tamu || "Tamu undangan"}
        slug={slug}
        kontak={await ambilKontak()}
        booth={
          tambahan?.booth &&
          `/booth/${slug}${tamu ? `?${new URLSearchParams({ untuk: tamu })}` : ""}`
        }
        suara={tambahan?.suara && ALAMAT_DRIVE}
      />
      <Penghitung slug={slug} />
    </div>
  );
}
