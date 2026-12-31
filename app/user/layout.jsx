import Kerangka from "@/components/admin/Kerangka";
import NotifOtomatis from "@/components/admin/NotifOtomatis";
import { kunciNotifSaya, pasangNotifSaya } from "@/components/pengguna/aksi";
import { redirect } from "next/navigation";
import { ambilRingkasChat } from "@/lib/chat";
import { ambilProfil } from "@/lib/pengguna";

export const viewport = { themeColor: "#F1EFF0", viewportFit: "cover" };

export default async function LayoutUser({ children }) {
  const { nama, email, peran, foto, whatsapp } = await ambilProfil();
  if (peran === "pengguna" && !whatsapp) redirect("/lengkapi");
  // Admin membalas dari halaman admin, jadi di sini tidak punya chat
  const chat = peran === "pengguna" ? await ambilRingkasChat() : null;
  return (
    <Kerangka
      bagian="pengguna"
      pengguna={{ nama, email, peran, foto }}
      chat={chat}
    >
      {peran === "pengguna" && (
        <NotifOtomatis kunci={kunciNotifSaya} pasang={pasangNotifSaya} />
      )}
      {children}
    </Kerangka>
  );
}
