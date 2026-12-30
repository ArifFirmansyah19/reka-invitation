import { redirect } from "next/navigation";
import ChatSaya from "@/components/chat/ChatSaya";
import { bukaChat } from "@/lib/chat";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { ambilProfil } from "@/lib/pengguna";

export const metadata = { title: "Chat admin, Reka" };
// Papan ketik HP mengecilkan halamannya, jadi kolom tulisnya tidak tertutup
export const viewport = {
  interactiveWidget: "resizes-content",
  themeColor: "#84253D",
  viewportFit: "cover",
};

export default async function Halaman() {
  const { nama, peran } = await ambilProfil();
  if (peran !== "pengguna") redirect("/admin/chat");
  const [awal, { admin }] = await Promise.all([
    bukaChat({ tandai: false }),
    ambilKatalog(),
  ]);
  if (!awal) throw new Error("Chat belum bisa dibuka");
  const depan = nama.trim().split(" ")[0] ?? "";
  return (
    <ChatSaya
      awal={awal}
      nama={depan && depan[0].toUpperCase() + depan.slice(1)}
      admin={admin
        .map((a, i) => ({
          nomor: i + 1,
          nama: a.nama === `Admin ${i + 1}` ? "" : a.nama,
          href: tautanWhatsApp(
            a.whatsapp,
            `Halo admin, saya ${nama || "pelanggan Reka"}. Saya mau tanya soal undangan saya di Reka.`,
          ),
        }))
        .filter((a) => a.href)}
    />
  );
}
