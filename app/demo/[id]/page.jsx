import { notFound } from "next/navigation";
import Undangan from "@/components/undangan/Undangan";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";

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
  const { untuk, bingkai } = await searchParams;
  const tema = (await ambilKatalog()).tema.find((t) => t.id === id);
  if (!tema) notFound();
  const tamu = typeof untuk === "string" ? untuk.trim().slice(0, 60) : "";

  return (
    <div className={fontTema}>
      <Undangan
        tema={tema}
        data={CONTOH}
        tamu={tamu || "Tamu undangan"}
        dalamBingkai={bingkai === "1"}
      />
    </div>
  );
}
