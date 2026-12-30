import { Kepala } from "@/components/admin/Bagian";
import Konten from "@/components/admin/konten/Konten";
import { ambilKonten, ambilPengaturan } from "@/lib/admin";
import { fontTema } from "@/lib/font";

export const metadata = { title: "Konten Instagram, Admin Reka" };

export default async function Halaman() {
  const [daftar, atur] = await Promise.all([ambilKonten(), ambilPengaturan()]);
  return (
    <div className={fontTema}>
      <Kepala judul="Konten Instagram">
        Gambar dibuat otomatis dari foto undangan pelanggan. Tekan salah satu
        untuk mengatur dan mengunduhnya.
      </Kepala>
      <Konten
        daftar={daftar}
        instagram={
          atur?.instagram?.startsWith("https") ? "" : (atur?.instagram ?? "")
        }
      />
    </div>
  );
}
