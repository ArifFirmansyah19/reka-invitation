import Ringkasan from "@/components/admin/Ringkasan";
import {
  ambilDaftarUndangan,
  ambilKunjunganHarian,
  ambilNotif,
  ambilPenggunaan,
  ambilPesanan,
} from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";

export const metadata = { title: "Ringkasan, Admin Reka" };

export default async function Halaman() {
  const pengguna = await wajibAdmin();
  const [pesanan, undangan, kunjungan, notif, penggunaan] = await Promise.all([
    ambilPesanan(),
    ambilDaftarUndangan(),
    ambilKunjunganHarian(),
    ambilNotif(),
    // Hanya peringatan, jadi tidak boleh menggagalkan halamannya
    pengguna.peran === "pemilik" ? ambilPenggunaan().catch(() => null) : null,
  ]);
  return (
    <Ringkasan
      pengguna={pengguna}
      pesanan={pesanan}
      undangan={undangan}
      kunjungan={kunjungan}
      kunciNotif={notif.kunci}
      penyimpanan={penggunaan?.persen}
    />
  );
}
