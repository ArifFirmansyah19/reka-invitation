import { Kepala } from "@/components/admin/Bagian";
import DaftarNotif from "@/components/admin/DaftarNotif";
import NotifHP from "@/components/admin/NotifHP";
import { ambilNotif } from "@/lib/admin";

export const metadata = { title: "Notifikasi, Admin Reka" };

export default async function Halaman() {
  const { kunci, daftar } = await ambilNotif();
  return (
    <>
      <Kepala judul="Notifikasi" />
      <NotifHP kunci={kunci} />
      <DaftarNotif daftar={daftar} />
    </>
  );
}
