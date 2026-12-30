import Link from "next/link";
import { Kepala, Kosong } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import PilihUndangan from "@/components/pengguna/PilihUndangan";
import Testimoni from "@/components/pengguna/Testimoni";
import { fontTema } from "@/lib/font";
import { ambilKontak } from "@/lib/katalog";
import { ambilTestimoniSaya, ambilUndanganSaya } from "@/lib/pengguna";
import { namaInstagram } from "@/lib/sosial";

export const metadata = { title: "Testimoni, Reka" };

const KABAR = {
  menunggu: "Terkirim, sedang dicek admin",
  tampil: "Tampil di website",
  tolak: "Sudah dikirim",
};

export default async function Halaman({ searchParams }) {
  const { undangan: minta } = await searchParams;
  const [semua, testimoni] = await Promise.all([
    ambilUndanganSaya(),
    ambilTestimoniSaya(),
  ]);
  const punya = (u) => testimoni.find((t) => t.undangan_id === u.id);
  // Hanya tema yang sudah dibeli dan pernah tayang, database juga memeriksanya
  const bisa = semua.filter(
    (u) => u.lunas_pada && ["aktif", "habis"].includes(u.keadaan),
  );
  const dipilih =
    bisa.find((u) => u.id === minta) ?? (bisa.length === 1 ? bisa[0] : null);
  if (dipilih) {
    const { instagram } = await ambilKontak();
    return (
      <div className={fontTema}>
        <Kepala judul="Testimoni">
          Untuk tema {dipilih.tema.nama} di undangan {dipilih.pasangan}
        </Kepala>
        <Testimoni
          key={dipilih.id}
          id={dipilih.id}
          pasangan={dipilih.pasangan}
          awal={punya(dipilih)}
          instagram={namaInstagram(instagram)}
        />
      </div>
    );
  }
  return (
    <>
      <Kepala judul="Testimoni">
        {bisa.length > 0 && "Pilih undangan yang mau kamu ceritakan."}
      </Kepala>
      {bisa.length ? (
        <PilihUndangan
          undangan={bisa}
          tujuan={(u) => `/user/testimoni?undangan=${u.id}`}
          ket={(u) =>
            `Tema ${u.tema.nama}. ${KABAR[punya(u)?.status] ?? "Belum ada testimoni"}`
          }
        />
      ) : (
        <>
          <Kosong>
            Testimoni bisa dikirim untuk tema yang sudah kamu beli dan
            undangannya sudah tayang.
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
