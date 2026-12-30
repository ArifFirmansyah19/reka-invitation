import { MessageCircle } from "lucide-react";
import { notFound } from "next/navigation";
import BingkaiAdmin from "@/components/chat/BingkaiAdmin";
import RuangChat from "@/components/chat/RuangChat";
import { IKON_BAR } from "@/components/chat/latar";
import { ambilProfil } from "@/lib/admin";
import { bukaChat } from "@/lib/chat";
import { tautanWhatsApp } from "@/lib/kontak";

export const metadata = { title: "Chat, Admin Reka" };
export const viewport = {
  interactiveWidget: "resizes-content",
  themeColor: "#84253D",
  viewportFit: "cover",
};

export default async function Halaman({ params }) {
  const { id } = await params;
  const [awal, { nama }] = await Promise.all([
    bukaChat({ untuk: id, tandai: false }),
    ambilProfil(),
  ]);
  if (!awal?.orang) notFound();
  const { orang } = awal;
  const wa = tautanWhatsApp(
    orang.whatsapp,
    `Halo ${orang.nama}, saya admin Reka.`,
  );
  return (
    <BingkaiAdmin terpilih={id}>
      <RuangChat
        key={id}
        awal={awal}
        untuk={id}
        saya={nama}
        kembali="/admin/chat"
        wa={wa}
        tambahan={
          wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka WhatsApp"
              className={IKON_BAR}
            >
              <MessageCircle aria-hidden="true" size={22} />
            </a>
          )
        }
        sambutan={
          <span className="text-redup">
            Belum ada pesan. Tulis duluan juga boleh.
          </span>
        }
      />
    </BingkaiAdmin>
  );
}
