import { CircleCheckBig } from "lucide-react";
import { Ajakan, Kepala } from "@/components/admin/Bagian";
import KartuSaya from "@/components/pengguna/KartuSaya";
import { fontTema } from "@/lib/font";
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
    <div className={fontTema}>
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
        <Ajakan
          Ikon={CircleCheckBig}
          judul="Belum ada yang tayang"
          href={semua.length ? "/user/draf" : "/user/buat"}
          tombol={semua.length ? "Lihat draf undangan" : "Buat undangan"}
          buat={!semua.length}
        >
          Undangan yang sudah bisa dibuka tamu akan muncul di sini.
        </Ajakan>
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
    </div>
  );
}
