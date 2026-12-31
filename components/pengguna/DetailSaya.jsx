import {
  ArrowLeft,
  Camera,
  ChevronRight,
  Eye,
  LockKeyhole,
  Images,
  Megaphone,
  MessageSquareQuote,
  Mic,
  Shuffle,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Status, waktuAcara } from "@/components/admin/Bagian";
import BagikanTautan from "@/components/admin/BagikanTautan";
import { TombolAksi } from "@/components/admin/Formulir";
import HasilTamu from "@/components/admin/HasilTamu";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import KartuEdit from "@/components/studio/KartuEdit";
import { HargaCoret } from "@/components/HargaTema";
import { bisaDihapus, pelangganBolehEdit, yakinHapus } from "@/lib/hakEdit";
import { rupiah } from "@/lib/paket";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import {
  hapusUcapanSaya,
  aturTayangSaya,
  hapusUndanganSaya,
  izinAdminSaya,
} from "./aksi";
import DataAdmin from "./DataAdmin";
import IzinInstagram from "./IzinInstagram";
import { langkah, panduan, statusSaya } from "./langkah";
import Panduan from "./Panduan";
import SiapHariH, { sudahPunya } from "./SiapHariH";
import TawaranTambahan, { bisaDitawarkan } from "./TawaranTambahan";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";

export default function DetailSaya({
  u,
  tema,
  lagu,
  desain,
  situs,
  alamatFoto,
  kontak = [],
  kirimData = [],
  tambahan,
  baru,
  bingkai = [],
}) {
  const { pesanan } = u;
  const lunas = Boolean(pesanan.lunas_pada);
  const bukti = u.pembayaran[0]?.status;
  const dasar = `/user/undangan/${u.id}`;
  const pernahTayang = ["aktif", "habis"].includes(u.keadaan);
  const batal = pesanan.status === "batal";
  const izinDijawab = typeof u.boleh_feed === "boolean";
  // Setelah tayang isinya dikunci, database juga menolaknya
  const terkunci = !["draf", "menunggu"].includes(u.status);
  const sisaRevisi = Math.max(
    0,
    pesanan.jatah_revisi - pesanan.revisi_terpakai,
  );
  const { ket } = langkah({
    ...u,
    lunas_pada: pesanan.lunas_pada,
    status_pesanan: pesanan.status,
    cara: pesanan.cara,
    data_dikirim_pada: pesanan.data_dikirim_pada,
    dari_admin: pesanan.dari_admin,
    bayar: bukti,
  });
  const pandu = panduan(u);
  const hapus = bisaDihapus(u, {
    lunas,
    dicek: bukti === "menunggu",
    boleh: pelangganBolehEdit(u),
  });
  const dibuatkan = pesanan.cara === "admin";
  const formulir = {
    undangan: u,
    tema,
    lagu,
    batasFoto: pesanan.batas_foto,
    alamatFoto,
  };
  const punya = batal ? [] : sudahPunya(tambahan, lunas);
  const ditawarkan =
    batal || ["habis", "nonaktif"].includes(u.keadaan)
      ? []
      : bisaDitawarkan(tambahan, punya);
  const LAINNYA = [
    {
      href: `/user/blast?undangan=${u.id}`,
      Ikon: Megaphone,
      nama: "WA Blast",
      ket: "Kirim undangan ke semua tamu",
    },
    {
      href: `/user/tamu?undangan=${u.id}`,
      Ikon: Users,
      nama: "Jawaban dan ucapan",
      ket: "Siapa yang hadir dan doa dari tamu",
    },
    {
      href: `${dasar}/booth`,
      Ikon: Camera,
      nama: "RekaBooth",
      ket: "Photobooth di HP tamu",
    },
    {
      href: `${dasar}/suara`,
      Ikon: Mic,
      nama: "RekaVoice",
      ket: "Tamu merekam ucapannya",
    },
    {
      href: `${dasar}/galeri`,
      Ikon: Images,
      nama: "GaleryManten",
      ket: "Foto dari HP tamu lewat kode QR",
    },
    ...(pernahTayang && lunas
      ? [
          {
            href: `/user/testimoni?undangan=${u.id}`,
            Ikon: MessageSquareQuote,
            nama: "Testimoni",
            ket: "Ceritakan pengalamanmu memakai Reka",
          },
        ]
      : []),
    // Yang ditawarkan atau sudah dibeli punya kartunya sendiri
  ].filter(
    (x) => ![...ditawarkan, ...punya].some((id) => x.href === `${dasar}/${id}`),
  );
  return (
    <>
      <Link href="/user" className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}>
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke undangan saya
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] md:text-4xl">
          {u.pasangan}
        </h1>
        <Status id={statusSaya(u.keadaan, lunas, { batal, bukti })} />
      </div>
      <p className="mt-2 mb-5 text-redup">
        {uraiTanggal(u.tanggal_acara).panjang},{" "}
        {waktuAcara(u.sisa).toLowerCase()}
      </p>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link
          href={
            u.keadaan === "aktif"
              ? `${situs}/u/${u.slug}`
              : `/pratinjau/${u.id}`
          }
          target="_blank"
          className={`whitespace-nowrap max-sm:flex-1 max-sm:px-3! ${gayaTombol("garis")}`}
        >
          <Eye aria-hidden="true" size={18} />
          {u.keadaan === "aktif" ? "Buka undangan" : "Lihat hasil"}
        </Link>
        {!batal && pelangganBolehEdit(u) && (
          <Link
            href={`/pratinjau/${u.id}`}
            target="_blank"
            className={`whitespace-nowrap max-sm:flex-1 max-sm:px-3! ${gayaTombol("garis")}`}
          >
            <Shuffle aria-hidden="true" size={18} />
            Coba tema lain
          </Link>
        )}
      </div>
      <div className="mb-10">
        <Panduan u={u} alamat={`${situs}/u/${u.slug}`} />
        {batal && (
          <section className="rounded-3xl bg-white p-5 lg:rounded-lg lg:border lg:border-garis lg:p-7">
            <h2 className="text-2xl leading-tight font-bold tracking-[-0.03em]">
              Pesanan ini dibatalkan
            </h2>
            <p className="mt-1.5 max-w-[56ch] text-pretty text-redup">
              Berubah pikiran? Minta admin membukanya lagi. Isi undanganmu masih
              tersimpan.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 max-sm:*:w-full">
              <Link href="/user/chat" className={gayaTombol("utama")}>
                Chat admin
              </Link>
              <Link href="/user/buat" className={gayaTombol("garis")}>
                Buat undangan baru
              </Link>
            </div>
          </section>
        )}
      </div>
      {punya.length > 0 && <SiapHariH id={u.id} d={tambahan} punya={punya} />}
      {!batal && !izinDijawab && <IzinInstagram id={u.id} />}

      <div className="grid gap-x-14 gap-y-10 xl:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0">
          {!batal && terkunci && (
            <section className="rounded-2xl bg-white p-5 lg:rounded lg:border lg:border-garis lg:p-6">
              <h2 className={`flex items-center gap-2.5 ${JUDUL}`}>
                <LockKeyhole aria-hidden="true" size={21} />
                Isinya sudah dikunci
              </h2>
              <p className="mt-1.5 max-w-[56ch] text-redup">
                {dibuatkan
                  ? "Undanganmu sudah tayang. Kalau ada yang perlu dibetulkan, kabari admin."
                  : u.izin_admin
                    ? "Admin sedang kamu izinkan mengubah undangan ini. Kabari bagian mana yang perlu dibetulkan."
                    : "Undanganmu sudah tayang. Kalau ada yang perlu dibetulkan, izinkan admin mengubahnya dulu, lalu kabari."}{" "}
                {sisaRevisi
                  ? `Sisa revisi: ${sisaRevisi} kali.`
                  : "Jatah revisimu sudah habis, tanyakan dulu ke admin."}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {!dibuatkan && (
                  <TombolAksi
                    aksi={izinAdminSaya}
                    data={{ id: u.id, boleh: u.izin_admin ? "tidak" : "ya" }}
                    gaya={u.izin_admin ? "teks" : "utama"}
                  >
                    {u.izin_admin
                      ? "Cabut izin admin"
                      : "Izinkan admin mengubah"}
                  </TombolAksi>
                )}
                <Link href="/user/chat" className={gayaTombol("garis")}>
                  Chat admin
                </Link>
                {kontak.map((k) => (
                  <a
                    key={k.href}
                    href={k.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={gayaTombol("garis")}
                  >
                    WhatsApp {k.nama}
                  </a>
                ))}
              </div>
            </section>
          )}
          {!batal && !terkunci && !dibuatkan && (
            <KartuEdit
              href={`${dasar}/edit`}
              u={u}
              tema={desain}
              alamatFoto={alamatFoto}
            />
          )}
          {!batal && !terkunci && dibuatkan && (
            <DataAdmin
              {...formulir}
              lunas={lunas}
              dariAdmin={pesanan.dari_admin}
              kirim={pelangganBolehEdit(u) && !lunas ? null : kirimData}
            />
          )}
          {ditawarkan.length > 0 && (
            <TawaranTambahan
              id={u.id}
              d={tambahan}
              tampil={ditawarkan}
              dasar={dasar}
              baru={baru}
              checkout={!lunas && !bukti}
              bingkai={bingkai}
              pasangan={{
                wanita: u.wanita,
                pria: u.pria,
                tanggal: u.tanggal_acara,
              }}
            />
          )}
          {(u.keadaan === "aktif" || hapus) && (
            <section className="mt-10 border-t border-garis pt-6">
              <h2 className={JUDUL}>
                {lunas ? "Matikan atau hapus" : "Hapus undangan"}
              </h2>
              <p className="mt-1.5 mb-4 max-w-[56ch] text-redup">
                {u.keadaan === "aktif"
                  ? "Undangan yang masih aktif tidak bisa langsung dihapus. Nonaktifkan dulu, supaya tidak ada tamu yang sedang memakainya."
                  : "Foto, daftar tamu, ucapan, dan semua isinya ikut terhapus. Foto di Google Drive milikmu tidak disentuh."}
              </p>
              <div className="flex flex-wrap gap-3">
                {u.keadaan === "aktif" && (
                  <TombolAksi
                    aksi={aturTayangSaya}
                    data={{ id: u.id, nyala: "tidak" }}
                    yakin="Tamu tidak bisa membuka undangan ini sampai kamu aktifkan lagi. Lanjutkan?"
                  >
                    Nonaktifkan
                  </TombolAksi>
                )}
                {u.keadaan === "nonaktif" && u.dimatikan_sendiri && (
                  <TombolAksi
                    aksi={aturTayangSaya}
                    data={{ id: u.id, nyala: "ya" }}
                    gaya="utama"
                  >
                    Aktifkan lagi
                  </TombolAksi>
                )}
                {hapus && (
                  <TombolAksi
                    aksi={hapusUndanganSaya}
                    data={{ id: u.id }}
                    gaya="teks"
                    yakin={yakinHapus(u.pasangan, lunas)}
                  >
                    Hapus undangan ini
                  </TombolAksi>
                )}
              </div>
            </section>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-10">
          <section className="rounded border border-garis p-5 max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white">
            <h2 className={`mb-4 ${JUDUL}`}>Rincian</h2>
            {!pandu && <p className="mb-4 text-redup">{ket}</p>}
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
              <dt className="text-redup">Paket</dt>
              <dd className="font-semibold">
                {pesanan.paket_nama},{" "}
                <HargaCoret
                  normal={pesanan.harga_normal}
                  harga={pesanan.harga}
                />
                {pesanan.promo_nama && (
                  <span className="block font-normal text-redup">
                    Promo {pesanan.promo_nama}, hemat{" "}
                    {rupiah(pesanan.harga_normal - pesanan.harga)}
                    {lunas && ". Harga ini tidak berubah lagi."}
                  </span>
                )}
              </dd>
              {pesanan.cara === "admin" && (
                <>
                  <dt className="text-redup">Revisi admin</dt>
                  <dd className="font-semibold">
                    Sisa {sisaRevisi} dari {pesanan.jatah_revisi} kali
                  </dd>
                </>
              )}
              <dt className="text-redup">Pembayaran</dt>
              <dd>
                <Status
                  id={
                    lunas
                      ? "lunas"
                      : batal
                        ? "batal"
                        : bukti === "menunggu"
                          ? "dicek"
                          : bukti === "ditolak"
                            ? "bukti_ditolak"
                            : "belum"
                  }
                />
              </dd>
              {u.berakhir_pada && (
                <>
                  <dt className="text-redup">Tayang sampai</dt>
                  <dd className="font-semibold">
                    {uraiTanggal(hariJakarta(u.berakhir_pada)).pendek}
                  </dd>
                </>
              )}
            </dl>
            {/* Tombol bayarnya ada di panduan kalau memang sudah gilirannya */}
            {!lunas && !batal && !pandu?.diBayar && (
              <Link
                href={`${dasar}/bayar`}
                className={`mt-5 ${gayaTombol("garis")}`}
              >
                {bukti === "menunggu" ? "Lihat pembayaran" : "Checkout"}
              </Link>
            )}
          </section>
          <ul className="rounded border border-garis px-5 max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white">
            {LAINNYA.map(({ href, Ikon, nama, ket: isi }) => (
              <li key={href} className="border-b border-garis last:border-0">
                <Link
                  href={href}
                  className={`flex min-h-16 items-center gap-4 py-3 transition-colors hover:text-ceri ${FOKUS}`}
                >
                  <Ikon aria-hidden="true" size={22} className="shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-bold">{nama}</span>
                    <span className="block text-sm text-redup">{isi}</span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    size={20}
                    className="ml-auto shrink-0 text-redup"
                  />
                </Link>
              </li>
            ))}
          </ul>
          {!batal && izinDijawab && (
            <IzinInstagram id={u.id} boleh={u.boleh_feed} />
          )}
          {u.keadaan === "aktif" && (
            <section>
              <h2 className={`mb-4 ${JUDUL}`}>Bagikan</h2>
              <BagikanTautan alamat={`${situs}/u/${u.slug}`} />
            </section>
          )}
          {pernahTayang && <HasilTamu u={u} aksiHapus={hapusUcapanSaya} />}
        </div>
      </div>
    </>
  );
}
