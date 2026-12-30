import Link from "next/link";
import { Kepala, Kosong } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import { ambilUndanganSaya } from "@/lib/pengguna";
import PilihUndangan from "./PilihUndangan";

// Pintu masuk layanan tambahan dari menu: pilih undangan yang aktif dulu.
// jalur: bagian akhir alamatnya, misalnya "booth".
export default async function PilihTambahan({ nama, jalur }) {
  const semua = await ambilUndanganSaya();
  const aktif = semua.filter((u) => u.keadaan === "aktif");
  return (
    <>
      <Kepala judul={nama}>
        {aktif.length > 0 && "Pilih undangannya dulu."}
      </Kepala>
      {aktif.length ? (
        <PilihUndangan
          undangan={aktif}
          tujuan={(u) => `/user/undangan/${u.id}/${jalur}`}
        />
      ) : (
        <>
          <Kosong>
            Belum ada undangan yang aktif. {nama} bisa dibuka dari sini setelah
            undanganmu tayang.
          </Kosong>
          <Link
            href={semua.length ? "/user/draf" : "/user/buat"}
            className={`mt-4 ${gayaTombol("utama")}`}
          >
            {semua.length ? "Lihat draf undangan" : "Buat undangan"}
          </Link>
        </>
      )}
    </>
  );
}
