import Kerangka from "@/components/admin/Kerangka";
import { ambilJumlahNotif, ambilProfil } from "@/lib/admin";

// Warna bar status HP disamakan dengan latar halaman admin
export const viewport = { themeColor: "#F1EFF0", viewportFit: "cover" };

export default async function LayoutAdmin({ children }) {
  const [{ nama, email, peran, foto }, notif] = await Promise.all([
    ambilProfil(),
    ambilJumlahNotif(),
  ]);
  return (
    <Kerangka pengguna={{ nama, email, peran, foto }} notif={notif}>
      {children}
    </Kerangka>
  );
}
