import { notFound } from "next/navigation";
import Undangan from "@/components/undangan/Undangan";
import { ambilUndangan } from "@/lib/admin";
import { wajibMasuk } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilSatuSaya } from "@/lib/pengguna";
import { susunUndangan } from "@/lib/undangan";

export const metadata = { title: "Hasil undangan, Reka" };

// Hanya untuk admin dan pemilik undangannya, termasuk undangan yang belum tayang. Tidak ikut dihitung
// sebagai kunjungan.
export default async function Pratinjau({ params }) {
  const { id } = await params;
  const { peran } = await wajibMasuk(`/pratinjau/${id}`);
  const u = await (peran === "pengguna" ? ambilSatuSaya : ambilUndangan)(id);
  const undangan =
    u &&
    susunUndangan({ ...u, ucapan: u.ucapan.filter((x) => x.pesan !== "") });
  if (!undangan) notFound();
  return (
    <div className={fontTema}>
      {undangan.contohFoto && (
        <p className="bg-[#FFF1CC] px-4 py-3 text-center text-[#6B4700]">
          Fotonya masih contoh tema, karena foto utama belum diunggah.
        </p>
      )}
      <Undangan
        tema={undangan.tema}
        data={undangan.data}
        tamu="Tamu undangan"
        pratinjau
      />
    </div>
  );
}
