import { CircleCheckBig, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { gayaTombol } from "@/components/admin/gaya";
import BingkaiFormulir from "@/components/formulir/BingkaiFormulir";
import SambungDrive from "@/components/formulir/SambungDrive";
import Tanggapan from "@/components/formulir/Tanggapan";
import Undangan from "@/components/undangan/Undangan";
import { fontTema } from "@/lib/font";
import { FOTO_ISI } from "@/lib/isian";
import { ambilKontak } from "@/lib/katalog";
import { bukaPratinjau } from "@/lib/pratinjau";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";
import { susunUndangan } from "@/lib/undangan";

export async function generateMetadata({ params }) {
  const u = await bukaPratinjau((await params).kode);
  const foto = u?.isi?.foto?.utama?.url;
  return {
    title: u ? `Pratinjau undangan ${u.wanita} & ${u.pria}` : "Pratinjau",
    description: "Cek dulu undanganmu sebelum dikirim ke tamu.",
    robots: { index: false },
    ...(FOTO_ISI.test(foto) && {
      openGraph: { images: [alamatBerkas("undangan", foto)] },
    }),
  };
}

// Dikirim admin ke pemesannya. Alamatnya tetap sama selama direvisi, dan
// setelah tayang langsung menuju undangan aslinya.
export default async function Halaman({ params, searchParams }) {
  const [{ kode }, { drive }] = await Promise.all([params, searchParams]);
  const u = await bukaPratinjau(kode);
  if (!u) notFound();
  const kabar = typeof drive === "string" ? drive : "";
  const tambahan = ["booth", "suara", "galeri"].filter((id) => u[id]);

  if (u.keadaan !== "pratinjau") {
    const alamat = `${SITUS_TAMU}/u/${u.slug}`;
    if (u.keadaan !== "aktif") notFound();
    if (!tambahan.length || (u.drive && !kabar)) redirect(`/u/${u.slug}`);
    return (
      <BingkaiFormulir>
        <section className="rounded-3xl bg-white p-6 lg:rounded-lg lg:p-8">
          <h1 className="flex items-center gap-3 text-[28px] leading-tight font-bold tracking-[-0.03em]">
            <CircleCheckBig
              aria-hidden="true"
              size={28}
              className="shrink-0 text-hijau"
            />
            Undanganmu sudah aktif
          </h1>
          <Link
            href={alamat}
            target="_blank"
            className={`mt-4 mb-6 max-sm:w-full ${gayaTombol("utama")}`}
          >
            <ExternalLink aria-hidden="true" size={19} />
            Buka undangan
          </Link>
          <SambungDrive
            kode={kode}
            drive={u.drive}
            kabar={kabar}
            tambahan={tambahan}
          />
        </section>
      </BingkaiFormulir>
    );
  }

  const undangan = susunUndangan({ ...u, ucapan: [] });
  if (!undangan) notFound();
  return (
    <div className={fontTema}>
      <Tanggapan
        kode={kode}
        pasangan={`${u.wanita} & ${u.pria}`}
        tambahan={tambahan}
        drive={u.drive}
        kabar={kabar}
        riwayat={u.tanggapan}
        contohFoto={undangan.contohFoto}
      />
      <Undangan
        key={undangan.tema.id}
        tema={undangan.tema}
        data={undangan.data}
        tamu="Tamu undangan"
        kontak={await ambilKontak()}
        pratinjau="pemesan"
        booth={u.booth && `/lihat/${kode}/booth`}
        suara={u.suara && "coba"}
      />
    </div>
  );
}
