import { Angka } from "./Bagian";
import { TombolAksi } from "./Formulir";
import GrafikHarian from "./GrafikHarian";
import { DAFTAR } from "./gaya";

const JUDUL = "mb-4 text-xl font-bold tracking-[-0.02em]";

// Jumlah kunjungan dan jawaban tamu, dipakai admin dan pemilik undangan
export default function HasilTamu({ u, aksiHapus }) {
  const { ringkas } = u;
  return (
    <>
      <section>
        <h2 className={JUDUL}>Kunjungan</h2>
        <dl className="mb-6 grid grid-cols-2 gap-x-5 gap-y-4">
          <Angka nama="kali dibuka">{ringkas.dibuka}</Angka>
          <Angka nama="tamu berbeda">{ringkas.pengunjung}</Angka>
          <Angka nama="akan hadir">{ringkas.hadir}</Angka>
          <Angka nama="belum bisa hadir">
            {ringkas.jawaban - ringkas.hadir}
          </Angka>
        </dl>
        <GrafikHarian data={u.harian} satuan="kali" />
      </section>
      <section>
        <h2 className={JUDUL}>Jawaban tamu ({ringkas.jawaban})</h2>
        {u.ucapan.length === 0 ? (
          <p className="text-redup">Belum ada tamu yang menjawab.</p>
        ) : (
          <ul className={`max-h-120 overflow-y-auto ${DAFTAR}`}>
            {u.ucapan.map((x) => (
              <li
                key={x.id}
                className="border-b border-garis py-3 wrap-anywhere"
              >
                <p className="font-bold">
                  {x.nama}
                  <span className="font-normal text-redup">
                    , {x.hadir ? "hadir" : "belum bisa"}
                  </span>
                </p>
                {x.pesan && <p>{x.pesan}</p>}
                <TombolAksi
                  aksi={aksiHapus}
                  data={{ id: x.id }}
                  gaya="teks"
                  yakin={`Hapus jawaban dari ${x.nama}? Tidak bisa dikembalikan.`}
                >
                  Hapus
                </TombolAksi>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
