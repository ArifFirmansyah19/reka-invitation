import { ArrowLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import KartuPratinjau from "./KartuPratinjau";
import { KirimKePelanggan, Publikasikan } from "./Selesaikan";
import KartuEdit from "@/components/studio/KartuEdit";
import { bisaDihapus, yakinHapus } from "@/lib/hakEdit";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Status, waktuAcara } from "./Bagian";
import { kurangIsi } from "@/components/pengguna/langkah";
import BagikanTautan from "./BagikanTautan";
import { TombolAksi } from "./Formulir";
import HasilTamu from "./HasilTamu";
import { aturUndangan, hapusUcapan, hapusUndangan } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";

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
        {u.keadaan === "aktif" && (
          <p className="text-sm text-redup">Mau dihapus? Nonaktifkan dulu.</p>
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

export default function DetailUndangan({
  u,
  desain,
  situs,
  alamatFoto,
  bolehEdit,
  pemilik,
  drive,
}) {
  const { ringkas, pesanan } = u;
  const lunas = Boolean(pesanan.lunas_pada);
  const tambahan = [u.booth, u.suara, u.galeri]
    .filter((t) => t && !t.lunas_pada)
    .reduce((n, t) => n + t.harga, 0);
  const dariAdmin = pesanan.cara === "admin";
  const terbitkan =
    dariAdmin &&
    pesanan.status !== "batal" &&
    ["draf", "menunggu"].includes(u.keadaan);
  const hapus =
    (!lunas || pemilik) &&
    bisaDihapus(u, { lunas, boleh: pesanan.cara === "admin" });
  return (
    <>
      <Link
        href="/admin/undangan"
        className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}
      >
        <ArrowLeft aria-hidden="true" size={18} />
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
          href={
            u.keadaan === "aktif"
              ? `${situs}/u/${u.slug}`
              : `/pratinjau/${u.id}`
          }
          target="_blank"
          className={gayaTombol("garis")}
        >
          {u.keadaan === "aktif" ? "Buka undangan" : "Lihat pratinjau"}
        </Link>
        <Link
          href={`/admin/undangan/${u.id}/kirim`}
          className={gayaTombol("garis")}
        >
          WA Blast
        </Link>
        <Link
          href={`/admin/undangan/${u.id}/booth`}
          className={gayaTombol("garis")}
        >
          RekaBooth
        </Link>
        <Link
          href={`/admin/undangan/${u.id}/suara`}
          className={gayaTombol("garis")}
        >
          RekaVoice
        </Link>
        <Link
          href={`/admin/undangan/${u.id}/galeri`}
          className={gayaTombol("garis")}
        >
          GaleryManten
        </Link>
        <Link
          href={`/admin/pesanan/${pesanan.nomor}`}
          className={gayaTombol("garis")}
        >
          Pesanan no. {pesanan.nomor}
        </Link>
      </div>

      <div className="grid gap-x-14 gap-y-10 xl:grid-cols-[1.7fr_1fr]">
        <div>
          {bolehEdit ? (
            <KartuEdit
              href={`/admin/undangan/${u.id}/edit`}
              u={u}
              tema={desain}
              alamatFoto={alamatFoto}
            />
          ) : (
            <section className="rounded-2xl bg-white p-5 lg:rounded lg:border lg:border-garis lg:p-6">
              <h2 className="flex items-center gap-2.5 text-xl font-bold tracking-[-0.02em]">
                <LockKeyhole aria-hidden="true" size={21} />
                Dibuat sendiri oleh pelanggan
              </h2>
              <p className="mt-1.5 max-w-[56ch] text-redup">
                Kamu hanya bisa melihatnya. Kalau dia minta dibetulkan, minta
                dia menekan Izinkan admin mengubah di halaman undangannya.
              </p>
              <Link
                href={`/admin/chat/${pesanan.pengguna_id}`}
                className={`mt-4 ${gayaTombol("garis")}`}
              >
                Chat pelanggan
              </Link>
            </section>
          )}
          {hapus && (
            <div className="mt-8 border-t border-garis pt-6">
              <TombolAksi
                aksi={hapusUndangan}
                data={{ id: u.id }}
                gaya="teks"
                yakin={yakinHapus(`${u.wanita} & ${u.pria}`, lunas)}
              >
                Hapus undangan ini
              </TombolAksi>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-10">
          {terbitkan && u.pratinjau && (
            <KartuPratinjau
              u={u}
              alamat={`${situs}/lihat/${u.pratinjau.kode}`}
              drive={drive}
            />
          )}
          {terbitkan ? (
            <Publikasikan
              u={u}
              kurang={kurangIsi(u).map(([nama]) => nama)}
              tambahan={tambahan}
            />
          ) : (
            <Penayangan u={u} lunas={lunas} />
          )}
          {u.keadaan === "aktif" && dariAdmin && (
            <KirimKePelanggan u={u} alamat={`${situs}/u/${u.slug}`} />
          )}
          {u.keadaan === "aktif" && (
            <section>
              <h2 className={JUDUL}>Bagikan</h2>
              <BagikanTautan alamat={`${situs}/u/${u.slug}`} />
            </section>
          )}
          <HasilTamu u={u} aksiHapus={hapusUcapan} />
        </div>
      </div>
    </>
  );
}
