import Link from "next/link";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { pemasukanHarian } from "@/lib/admin";
import { rupiah } from "@/lib/paket";
import { GAWAT, WASPADA } from "@/lib/penyimpanan";
import { hariJakarta, sisaHari, uraiTanggal } from "@/lib/tanggal";
import { waktuAcara } from "./Bagian";
import GrafikHarian from "./GrafikHarian";
import NotifHP from "./NotifHP";
import { DAFTAR } from "./gaya";

const TUGAS = {
  dikerjakan: (p) => `Kerjakan undangan ${p.pasangan}`,
  revisi: (p) => `Kerjakan revisi ${p.pasangan}`,
  menunggu_bayar: (p) => `${p.pasangan} belum bayar`,
};

// Yang acaranya paling dekat dikerjakan lebih dulu
function daftarTugas(pesanan, undangan) {
  const menunggu = undangan.filter(
    (u) => u.keadaan === "menunggu" && u.lunas_pada,
  );
  const bukti = pesanan.filter((p) => p.buktiMenunggu);
  return [
    ...bukti.map((p) => ({
      kunci: `bukti-${p.id}`,
      judul: `Cek bukti bayar ${p.pasangan}`,
      href: "/admin/pembayaran/pelanggan",
      sisa: p.sisa,
    })),
    ...menunggu.map((u) => ({
      kunci: u.id,
      judul: `Setujui undangan ${u.pasangan}`,
      href: `/admin/undangan/${u.id}`,
      sisa: u.sisa,
    })),
    ...pesanan
      .filter(
        (p) =>
          TUGAS[p.status] &&
          !p.buktiMenunggu &&
          !menunggu.some((u) => u.pesanan_id === p.id),
      )
      .map((p) => ({
        kunci: p.id,
        judul: TUGAS[p.status](p),
        href: `/admin/pesanan/${p.nomor}`,
        sisa: p.sisa,
      })),
  ].sort((a, b) => a.sisa - b.sisa);
}

export default function Ringkasan({
  pengguna,
  pesanan,
  undangan,
  kunjungan,
  kunciNotif,
  penyimpanan = 0,
}) {
  const tugas = daftarTugas(pesanan, undangan);
  const aktif = undangan.filter((u) => u.keadaan === "aktif");
  const dekat = aktif.filter((u) => u.sisa >= 0).slice(0, 5);
  const segeraHabis = aktif.filter(
    (u) => sisaHari(hariJakarta(u.berakhir_pada)) <= 14,
  );
  const pemilik = pengguna.peran === "pemilik";
  const masuk = pemasukanHarian(pesanan);

  const angka = [
    ["Undangan aktif", aktif.length, "/admin/undangan?status=aktif"],
    ["Semua pesanan", pesanan.length, "/admin/pesanan"],
    [
      "Kunjungan 14 hari",
      kunjungan.reduce((n, k) => n + k.jumlah, 0),
      "/admin/undangan",
    ],
  ];

  return (
    <>
      <section className="rounded-lg bg-ceri-tua p-5 text-white max-lg:rounded-3xl md:p-8">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance md:text-4xl">
          {tugas.length
            ? `${tugas.length} pekerjaan menunggu kamu`
            : pesanan.length
              ? "Semua pesanan sudah beres"
              : "Belum ada pesanan"}
        </h1>
        <p className="mt-2 text-white/85">
          {tugas.length
            ? "Diurutkan dari acara yang paling dekat."
            : "Ada pelanggan yang minta dibuatkan? Mulai dari sini."}
        </p>
        {tugas.length > 0 ? (
          <ul className="mt-6 divide-y divide-white/25 border-t border-white/25">
            {tugas.slice(0, 8).map((t) => (
              <li key={t.kunci}>
                <Link
                  href={t.href}
                  className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-0.5 py-3 outline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-3 focus-visible:outline-white"
                >
                  <span className="text-lg font-bold">{t.judul}</span>
                  <span className="text-white/85">
                    Acara {waktuAcara(t.sisa).toLowerCase()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Link
            href="/admin/buat"
            className="mt-5 inline-flex min-h-12 items-center rounded bg-white px-5 font-bold text-tinta outline-offset-3 hover:bg-kabut focus-visible:outline-3 focus-visible:outline-white"
          >
            Buat undangan
          </Link>
        )}
      </section>

      {penyimpanan >= WASPADA && (
        <Link
          href="/admin/penyimpanan"
          className={`mt-6 flex items-center justify-between gap-4 rounded-2xl px-4 py-3.5 font-semibold max-lg:mt-4 ${penyimpanan >= GAWAT ? "bg-ceri-muda text-ceri" : "bg-kuning-muda text-kuning-tua"} ${FOKUS}`}
        >
          {penyimpanan >= 100
            ? "Penyimpanan sudah melewati batas"
            : `Penyimpanan sudah terpakai ${penyimpanan}%`}
          <span className="shrink-0 font-bold">Lihat</span>
        </Link>
      )}

      <NotifHP kunci={kunciNotif} ringkas />

      <dl className="mt-8 grid grid-cols-3 divide-x divide-garis border-y border-garis max-lg:mt-4 max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white">
        {angka.map(([nama, nilai, href]) => (
          <Link
            key={nama}
            href={href}
            className={`flex flex-col-reverse justify-end px-3 py-4 lg:first:pl-0 hover:text-ceri md:px-6 ${FOKUS}`}
          >
            <dt className="text-sm text-redup md:text-base">{nama}</dt>
            <dd className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
              {nilai}
            </dd>
          </Link>
        ))}
      </dl>

      {segeraHabis.length > 0 && (
        <p className="mt-6 rounded bg-kuning-muda max-lg:mt-4 max-lg:rounded-2xl px-4 py-3 text-kuning-tua">
          Masa tayang hampir habis:{" "}
          {segeraHabis.map((u) => u.pasangan).join(", ")}.
        </p>
      )}

      <div className="mt-10 grid gap-x-14 gap-y-10 xl:grid-cols-2">
        {pemilik && (
          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4">
              <div>
                <h2 className="text-redup">Pemasukan 14 hari terakhir</h2>
                <p className="text-3xl font-bold tracking-[-0.03em]">
                  {rupiah(masuk.reduce((n, d) => n + d.jumlah, 0))}
                </p>
              </div>
              <Link href="/admin/keuangan" className={`${TAUTAN} ${FOKUS}`}>
                Buka keuangan
              </Link>
            </div>
            <GrafikHarian data={masuk} satuan="rupiah" />
          </section>
        )}
        <section>
          <h2 className="mb-5 text-xl font-bold tracking-[-0.02em]">
            Undangan dibuka tamu
          </h2>
          <GrafikHarian data={kunjungan} satuan="kali" />
        </section>
        {dekat.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
              Acara terdekat
            </h2>
            <ul className={DAFTAR}>
              {dekat.map((u) => (
                <li key={u.id} className="border-b border-garis">
                  <Link
                    href={`/admin/undangan/${u.id}`}
                    className={`grid grid-cols-[1fr_auto] gap-x-4 py-3 hover:text-ceri ${FOKUS}`}
                  >
                    <span className="font-bold">{u.pasangan}</span>
                    <span className="text-right font-semibold">
                      {waktuAcara(u.sisa)}
                    </span>
                    <span className="text-sm text-redup">
                      {uraiTanggal(u.tanggal_acara).pendek}
                    </span>
                    <span className="text-right text-sm text-redup">
                      {u.hadir} tamu akan hadir
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
