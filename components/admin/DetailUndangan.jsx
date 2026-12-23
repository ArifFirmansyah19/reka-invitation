import Link from "next/link";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Angka, Status, waktuAcara } from "./Bagian";
import BagikanTautan from "./BagikanTautan";
import EditorUndangan from "./EditorUndangan";
import { TombolAksi } from "./Formulir";
import GrafikHarian from "./GrafikHarian";
import { aturUndangan, hapusUcapan } from "./aksi";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";

const JUDUL = "mb-4 text-xl font-bold tracking-[-0.02em]";

const KETERANGAN = {
  draf: "Belum bisa dibuka tamu. Lengkapi isinya, simpan, lalu tayangkan.",
  menunggu: "Isinya sudah siap dan menunggu disetujui.",
  aktif: "Sudah bisa dibuka tamu.",
  habis: "Masa tayangnya sudah habis. Perpanjang supaya bisa dibuka lagi.",
  nonaktif: "Sedang dimatikan. Tamu tidak bisa membukanya.",
};

function Penayangan({ u, lunas }) {
  const data = (tindakan) => ({ id: u.id, tindakan });
  const siapTayang = ["draf", "menunggu", "nonaktif"].includes(u.keadaan);
  return (
    <section className="rounded border border-garis p-5 max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white">
      <h2 className="text-xl font-bold tracking-[-0.02em]">Penayangan</h2>
      <p className="mt-1 mb-4 text-redup">
        {KETERANGAN[u.keadaan]}
        {u.keadaan === "menunggu" &&
          !lunas &&
          " Pesanannya belum lunas, jadi belum bisa tayang."}
      </p>
      <div className="flex flex-col items-start gap-3">
        {siapTayang && lunas && (
          <TombolAksi aksi={aturUndangan} data={data("setujui")} gaya="utama">
            Setujui dan tayangkan
          </TombolAksi>
        )}
        {u.keadaan === "draf" && !lunas && (
          <TombolAksi aksi={aturUndangan} data={data("ajukan")} gaya="utama">
            Tandai siap tayang
          </TombolAksi>
        )}
        {["aktif", "habis"].includes(u.keadaan) && (
          <TombolAksi
            aksi={aturUndangan}
            data={data("perpanjang")}
            isian={
              <select
                name="bulan"
                aria-label="Lama perpanjangan"
                defaultValue="3"
                className={`${KOLOM} w-auto!`}
              >
                {[1, 3, 6, 12].map((n) => (
                  <option key={n} value={n}>
                    {n} bulan
                  </option>
                ))}
              </select>
            }
          >
            Perpanjang
          </TombolAksi>
        )}
        {u.keadaan === "aktif" && (
          <TombolAksi
            aksi={aturUndangan}
            data={data("nonaktifkan")}
            gaya="teks"
            yakin="Tamu tidak bisa membuka undangan ini sampai diaktifkan lagi. Lanjutkan?"
          >
            Nonaktifkan
          </TombolAksi>
        )}
        {u.berakhir_pada && (
          <p className="text-sm text-redup">
            Tayang sampai {uraiTanggal(hariJakarta(u.berakhir_pada)).pendek}.
          </p>
        )}
      </div>
    </section>
  );
}

export default function DetailUndangan({ u, tema, lagu, situs, alamatFoto }) {
  const { ringkas, pesanan } = u;
  return (
    <>
      <Link
        href="/admin/undangan"
        className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}
      >
        Kembali ke undangan
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] md:text-4xl">
          {u.wanita} &amp; {u.pria}
        </h1>
        <Status id={u.keadaan} />
        <Status id={pesanan.lunas_pada ? "lunas" : "belum"} />
      </div>
      <p className="mt-2 mb-6 text-redup">
        {uraiTanggal(u.tanggal_acara).panjang}, {waktuAcara(ringkas.sisa ?? 0)}
      </p>
      <div className="mb-8 flex flex-wrap gap-3">
        <Link
          href={`/pratinjau/${u.id}`}
          target="_blank"
          className={gayaTombol("garis")}
        >
          Lihat hasil
        </Link>
        <Link
          href={`/admin/pesanan/${pesanan.nomor}`}
          className={gayaTombol("garis")}
        >
          Pesanan no. {pesanan.nomor}
        </Link>
      </div>

      <div className="grid gap-x-14 gap-y-10 xl:grid-cols-[1.7fr_1fr]">
        <div className="max-xl:order-last">
          <EditorUndangan
            undangan={u}
            tema={tema}
            lagu={lagu}
            batasFoto={pesanan.batas_foto}
            alamatFoto={alamatFoto}
          />
        </div>
        <div className="flex flex-col gap-10">
          <Penayangan u={u} lunas={Boolean(pesanan.lunas_pada)} />
          {u.keadaan === "aktif" && (
            <section>
              <h2 className={JUDUL}>Bagikan</h2>
              <BagikanTautan alamat={`${situs}/u/${u.slug}`} />
            </section>
          )}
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
                      aksi={hapusUcapan}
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
        </div>
      </div>
    </>
  );
}
