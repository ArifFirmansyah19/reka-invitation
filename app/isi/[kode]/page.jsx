import Link from "next/link";
import { notFound } from "next/navigation";
import BingkaiFormulir from "@/components/formulir/BingkaiFormulir";
import IsiFormulir from "@/components/formulir/IsiFormulir";
import { gayaTombol } from "@/components/admin/gaya";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { pesanFormulir } from "@/lib/pesanAdmin";
import { SITUS_TAMU, alamatBerkas, db } from "@/lib/supabase";
import { TANGGAL_KOSONG } from "@/lib/tanggal";

export const metadata = {
  title: "Isi data undangan, Reka",
  robots: { index: false },
};

export default async function Halaman({ params }) {
  const { kode } = await params;
  if (!/^[0-9a-f]{32}$/.test(kode)) notFound();
  const [{ data: f }, { tema, lagu, admin }] = await Promise.all([
    db("rpc/buka_formulir", { metode: "POST", isi: { p_kode: kode } }),
    ambilKatalog(),
  ]);
  if (!f) notFound();
  const kontak = admin.find((a) => a.whatsapp)?.whatsapp;
  const siap = tema.filter((t) => t.siap);
  const { isi: baris = {} } = f;
  return (
    <BingkaiFormulir>
      {f.status === "diterapkan" ? (
        <section className="rounded-3xl bg-white p-6 lg:rounded-lg lg:p-8">
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em]">
            Undanganmu sedang disusun
          </h1>
          <p className="mt-2 text-redup">
            Datanya sudah dipakai admin. Ada yang berubah? Kabari admin saja.
          </p>
          <Link
            href={
              tautanWhatsApp(
                kontak,
                "Halo Admin Reka, saya mau mengubah data undangan saya.",
              ) ?? "/bantuan"
            }
            className={`mt-5 ${gayaTombol("utama")}`}
          >
            Kabari admin
          </Link>
        </section>
      ) : (
        <IsiFormulir
          kode={kode}
          awal={f}
          undangan={{
            id: "",
            slug: "baru",
            tema_id: siap.some((t) => t.id === baris.tema_id)
              ? baris.tema_id
              : siap[0].id,
            lagu_id: baris.lagu_id ?? "",
            wanita: baris.wanita ?? "",
            pria: baris.pria ?? "",
            tanggal_acara: baris.tanggal_acara ?? "",
            isi: baris.isi ?? {},
          }}
          tema={siap}
          lagu={lagu}
          alamatFoto={alamatBerkas("undangan", "")}
          wa={tautanWhatsApp(
            kontak,
            pesanFormulir({
              u: {
                wanita: baris.wanita ?? "",
                pria: baris.pria ?? "",
                tanggal_acara: baris.tanggal_acara || TANGGAL_KOSONG,
                isi: baris.isi ?? {},
              },
              nama: f.nama,
              permintaan: f.permintaan,
              tema: siap.find((t) => t.id === baris.tema_id)?.nama,
              situs: SITUS_TAMU,
            }),
          )}
        />
      )}
    </BingkaiFormulir>
  );
}
