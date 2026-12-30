import { MessageCircle } from "lucide-react";
import { notFound } from "next/navigation";
import FotoProfil from "@/components/admin/FotoProfil";
import { gayaTombol } from "@/components/admin/gaya";
import BingkaiAdmin from "@/components/chat/BingkaiAdmin";
import RuangChat from "@/components/chat/RuangChat";
import { bukaChat } from "@/lib/chat";
import { tautanWhatsApp } from "@/lib/kontak";

export const metadata = { title: "Chat, Admin Reka" };
export const viewport = { interactiveWidget: "resizes-content" };

export default async function Halaman({ params }) {
  const { id } = await params;
  const awal = await bukaChat({ untuk: id, tandai: false });
  if (!awal?.orang) notFound();
  const { orang } = awal;
  const wa = tautanWhatsApp(
    orang.whatsapp,
    `Halo ${orang.nama}, saya admin Reka.`,
  );
  return (
    <BingkaiAdmin terpilih={id}>
      <div className="mb-3 flex items-center gap-3">
        <FotoProfil pengguna={orang} className="size-11 text-lg" />
        <div className="min-w-0 flex-1 leading-tight">
          <h2 className="truncate text-lg font-bold">{orang.nama}</h2>
          <p className="truncate text-sm text-redup">{orang.email}</p>
        </div>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={gayaTombol("garis")}
          >
            <MessageCircle aria-hidden="true" size={18} />
            WhatsApp
          </a>
        )}
      </div>
      <RuangChat
        key={id}
        awal={awal}
        untuk={id}
        sambutan={
          <span className="text-redup">
            Belum ada pesan. Tulis duluan juga boleh.
          </span>
        }
      />
    </BingkaiAdmin>
  );
}
