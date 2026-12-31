import { Ajakan, Kepala } from "@/components/admin/Bagian";
import { ambilUndanganSaya } from "@/lib/pengguna";
import PilihUndangan from "./PilihUndangan";

const keterangan = (u, jalur) =>
  u.tambahan_lunas?.[jalur] !== undefined
    ? "Sudah terpasang"
    : u.tambahan?.[jalur] !== undefined
      ? "Dipilih, belum dibayar"
      : "";

// Pintu masuk layanan tambahan dari menu: pilih undangannya dulu, yang sudah
// aktif di atas. Untuk draf, tambahannya ikut dibayar di Checkout.
// jalur: bagian akhir alamatnya, misalnya "booth".
export default async function PilihTambahan({ nama, jalur, Ikon }) {
  const semua = await ambilUndanganSaya();
  const bisa = semua
    .filter(
      (u) =>
        ["aktif", "menunggu", "draf"].includes(u.keadaan) &&
        u.status_pesanan !== "batal",
    )
    .sort((a, b) => (b.keadaan === "aktif") - (a.keadaan === "aktif"));
  return (
    <>
      <Kepala judul={nama}>
        {bisa.length > 0 && "Pilih undangannya dulu."}
      </Kepala>
      {bisa.length ? (
        <PilihUndangan
          undangan={bisa}
          status
          ket={(u) => keterangan(u, jalur)}
          tujuan={(u) => `/user/undangan/${u.id}/${jalur}`}
        />
      ) : (
        <Ajakan
          Ikon={Ikon}
          judul="Belum ada undangan"
          href="/user/buat"
          tombol="Buat undangan"
          buat
        >
          {nama} dipasang di undanganmu, jadi buat dulu undangannya.
        </Ajakan>
      )}
    </>
  );
}
