import Link from "next/link";
import { Kepala, Kosong } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import KartuSaya from "@/components/pengguna/KartuSaya";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Draf undangan, Reka" };

export default async function Halaman() {
  const draf = (await ambilUndanganSaya()).filter((u) =>
    ["draf", "menunggu"].includes(u.keadaan),
  );
  return (
    <>
      <Kepala
        judul="Draf undangan"
        aksiHp={false}
        aksi={
          <Link href="/user/buat" className={gayaTombol("utama")}>
            Buat undangan
          </Link>
        }
      >
        {draf.length > 0 && "Belum tayang, jadi tamu belum bisa membukanya."}
      </Kepala>
      {draf.length ? (
        <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
          {draf.map((u) => (
            <KartuSaya key={u.id} u={u} />
          ))}
        </ul>
      ) : (
        <>
          <Kosong>Tidak ada draf.</Kosong>
          <Link
            href="/user/buat"
            className={`mt-4 lg:hidden! ${gayaTombol("utama")}`}
          >
            Buat undangan
          </Link>
        </>
      )}
    </>
  );
}
