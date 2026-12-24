import { notFound } from "next/navigation";
import SedangDibuat from "@/components/undangan/SedangDibuat";
import Undangan from "@/components/undangan/Undangan";
import { CONTOH, contohUntuk } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";
import { tokohDariAlamat } from "@/lib/tokoh";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const tema = (await ambilKatalog()).tema.find((t) => t.id === id);
  return {
    title: tema ? `Demo ${tema.nama}, Reka Invitation` : "Demo undangan",
    robots: { index: false },
  };
}

// Nama tamu diambil dari link, misalnya /demo/bunga?untuk=Om+Hendra
export default async function HalamanDemo({ params, searchParams }) {
  const { id } = await params;
  const { untuk, bingkai, tokoh } = await searchParams;
  const tema = (await ambilKatalog()).tema.find((t) => t.id === id);
  if (!tema) notFound();
  const tamu = typeof untuk === "string" ? untuk.trim().slice(0, 60) : "";

  if (!tema.siap)
    return (
      <div className={fontTema}>
        <SedangDibuat
          tema={tema}
          pasangan={{
            wanita: CONTOH.wanita.panggilan,
            pria: CONTOH.pria.panggilan,
            tanggal: CONTOH.tanggal,
          }}
          tamu={tamu || "Bapak Hendra & Keluarga"}
          tokoh={tokohDariAlamat(tokoh)}
          dalamBingkai={bingkai === "1"}
        />
      </div>
    );

  return (
    <div className={fontTema}>
      <Undangan
        tema={tema}
        data={contohUntuk(tema.susunan)}
        kontak={await ambilKontak()}
        tamu={tamu || "Bapak Hendra & Keluarga"}
        dalamBingkai={bingkai === "1"}
      />
    </div>
  );
}
