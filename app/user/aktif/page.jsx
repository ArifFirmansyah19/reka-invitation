import Link from "next/link";
import { Kepala, Kosong } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import KartuSaya from "@/components/pengguna/KartuSaya";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Undangan aktif, Reka" };

const DAFTAR = "grid gap-3 lg:grid-cols-2 lg:gap-5";

export default async function Halaman() {
  const semua = await ambilUndanganSaya();
  const aktif = semua.filter((u) => u.keadaan === "aktif");
  const selesai = semua.filter((u) =>
    ["habis", "nonaktif"].includes(u.keadaan),
  );
  return (
    <>
      <Kepala judul="Undangan aktif">
        {aktif.length > 0 && "Sudah tayang dan bisa dibuka tamu."}
      </Kepala>
      {aktif.length ? (
        <ul className={DAFTAR}>
          {aktif.map((u) => (
            <KartuSaya key={u.id} u={u} />
          ))}
        </ul>
      ) : (
        <>
          <Kosong>Belum ada undangan yang tayang.</Kosong>
          <Link href="/user/draf" className={`mt-4 ${gayaTombol("utama")}`}>
            Lihat draf undangan
          </Link>
        </>
      )}
      {selesai.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            Sudah tidak tayang
          </h2>
          <ul className={DAFTAR}>
            {selesai.map((u) => (
              <KartuSaya key={u.id} u={u} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
