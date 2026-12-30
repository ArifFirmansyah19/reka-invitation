import Ringkasan from "@/components/admin/Ringkasan";
import {
  ambilDaftarUndangan,
  ambilKunjunganHarian,
  ambilNotif,
  ambilPesanan,
} from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";

export const metadata = { title: "Ringkasan, Admin Reka" };

export default async function Halaman() {
  const pengguna = await wajibAdmin();
  const [pesanan, undangan, kunjungan, notif] = await Promise.all([
    ambilPesanan(),
    ambilDaftarUndangan(),
    ambilKunjunganHarian(),
    ambilNotif(),
  ]);
  return (
    <Ringkasan
      pengguna={pengguna}
      pesanan={pesanan}
      undangan={undangan}
      kunjungan={kunjungan}
      kunciNotif={notif.kunci}
    />
  );
}
