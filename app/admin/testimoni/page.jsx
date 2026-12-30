import { Kepala, Kosong, Status } from "@/components/admin/Bagian";
import { TombolAksi } from "@/components/admin/Formulir";
import { aturTestimoni } from "@/components/admin/aksi";
import { ambilTestimoni } from "@/lib/admin";
import { uraiTanggal } from "@/lib/tanggal";

export const metadata = { title: "Testimoni, Admin Reka" };

const STATUS = { menunggu: "baru", tampil: "tampil", tolak: "sembunyi" };

export default async function Halaman() {
  const daftar = await ambilTestimoni();
  return (
    <>
      <Kepala judul="Testimoni">
        Ditulis pelanggan dari akunnya, setelah undangannya tayang. Yang kamu
        tampilkan muncul di bagian bawah halaman depan.
      </Kepala>
      {!daftar.length && (
        <Kosong>
          Belum ada testimoni. Pelanggan bisa menulisnya di halaman undangannya.
        </Kosong>
      )}
      <ul className="grid gap-4 lg:grid-cols-2">
        {daftar.map((t) => (
          <li
            key={t.id}
            className="flex flex-col items-start rounded-2xl bg-white p-5 lg:rounded lg:border lg:border-garis"
          >
            <Status id={STATUS[t.status]} />
            <p className="mt-3 text-lg leading-snug wrap-anywhere">“{t.isi}”</p>
            <p className="mt-2 mb-4 text-redup">
              <strong className="text-tinta">{t.nama}</strong>,{" "}
              {uraiTanggal(t.hari).pendek}
            </p>
            <div className="mt-auto flex flex-wrap gap-3">
              <TombolAksi
                aksi={aturTestimoni}
                data={{
                  id: t.id,
                  tindakan: t.status === "tampil" ? "sembunyikan" : "tampilkan",
                }}
                gaya={t.status === "menunggu" ? "utama" : "garis"}
              >
                {t.status === "tampil" ? "Sembunyikan" : "Tampilkan"}
              </TombolAksi>
              <TombolAksi
                aksi={aturTestimoni}
                data={{ id: t.id, tindakan: "hapus" }}
                gaya="teks"
                yakin={`Hapus testimoni ${t.nama}? Tidak bisa dikembalikan.`}
              >
                Hapus
              </TombolAksi>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
