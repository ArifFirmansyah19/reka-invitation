import { FilePenLine } from "lucide-react";
import { Ajakan, Kepala, TombolBuat } from "@/components/admin/Bagian";
import KartuSaya from "@/components/pengguna/KartuSaya";
import { fontTema } from "@/lib/font";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Draf undangan, Reka" };

export default async function Halaman() {
  const draf = (await ambilUndanganSaya()).filter((u) =>
    ["draf", "menunggu"].includes(u.keadaan),
  );
  return (
    <div className={fontTema}>
      <Kepala
        judul="Draf undangan"
        aksiHp={false}
        aksi={draf.length > 0 && <TombolBuat href="/user/buat" />}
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
        <Ajakan
          Ikon={FilePenLine}
          judul="Tidak ada draf"
          href="/user/buat"
          tombol="Buat undangan"
          buat
        >
          Undangan yang belum tayang akan muncul di sini.
        </Ajakan>
      )}
    </div>
  );
}
