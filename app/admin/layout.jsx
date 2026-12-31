import Kerangka from "@/components/admin/Kerangka";
import NotifOtomatis from "@/components/admin/NotifOtomatis";
import { ambilJumlahNotif, ambilProfil } from "@/lib/admin";
import { ambilRingkasChat } from "@/lib/chat";

// Warna bar status HP disamakan dengan latar halaman admin
export const viewport = { themeColor: "#F1EFF0", viewportFit: "cover" };

export default async function LayoutAdmin({ children }) {
  const [{ nama, email, peran, foto }, notif, chat] = await Promise.all([
    ambilProfil(),
    ambilJumlahNotif(),
    ambilRingkasChat(true),
  ]);
  return (
    <Kerangka pengguna={{ nama, email, peran, foto }} notif={notif} chat={chat}>
      <NotifOtomatis />
      {children}
    </Kerangka>
  );
}
