import { ArrowRight, Check, Play, ShoppingCart } from "lucide-react";
import Link from "next/link";
import MiniStrip from "@/components/booth/MiniStrip";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { TAMBAHAN } from "@/lib/tambahan";

const foto = (nama, posisi = "50% 35%") => ({
  background: `url("/foto/${nama}.webp") ${posisi} / cover`,
});

// Dua strip foto dengan nama pasangannya sendiri, terpotong di tepi bawah
const GambarBooth = ({ bingkai, pasangan }) =>
  bingkai.slice(0, 2).map((b, i) => (
    <span
      key={b.id}
      className={`absolute top-5 w-[34%] shadow-[0_10px_24px_rgb(56_41_1/0.25)] transition-transform duration-300 ${i ? "right-[13%] mt-5 rotate-6 group-hover:rotate-3" : "left-[13%] -rotate-6 group-hover:-rotate-3"}`}
    >
      <MiniStrip bingkai={b} pasangan={pasangan} pas />
    </span>
  ));

const FOTO = [
  ["geng", "left-[7%] top-[14%] -rotate-8"],
  ["piknik", "right-[7%] top-[12%] rotate-7"],
  ["ketawa", "inset-x-0 mx-auto top-[26%] -rotate-2"],
];
const GambarGaleri = () =>
  FOTO.map(([nama, letak]) => (
    <span
      key={nama}
      className={`absolute aspect-[4/5] w-[39%] border-5 border-white shadow-[0_10px_24px_rgb(22_50_31/0.25)] transition-transform duration-300 group-hover:rotate-0 ${letak}`}
      style={foto(nama)}
    />
  ));

const NADA = [
  30, 55, 80, 45, 95, 60, 35, 75, 100, 50, 70, 40, 85, 55, 30, 65, 45, 25,
];
const Pesan = ({ nama, className }) => (
  <span
    className={`flex items-center gap-2 rounded-2xl bg-white p-2 shadow-[0_8px_20px_rgb(20_40_70/0.16)] ${className}`}
  >
    <span className="size-9 shrink-0 rounded-full" style={foto(nama)} />
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ceri text-white">
      <Play size={13} fill="currentColor" />
    </span>
    <span className="flex h-7 min-w-0 flex-1 items-center gap-[2px] overflow-hidden">
      {NADA.map((n, i) => (
        <span
          key={i}
          className="w-[3px] shrink-0 rounded-full bg-tinta/65"
          style={{ height: `${n}%` }}
        />
      ))}
    </span>
  </span>
);
const GambarSuara = () => (
  <span className="absolute inset-0 flex flex-col justify-center gap-3 px-4">
    <Pesan nama="ketawa" className="mr-6" />
    <Pesan nama="santai-wanita" className="ml-6" />
  </span>
);

const DAFTAR = [
  {
    id: "booth",
    nama: "RekaBooth",
    ajakan: "Photobooth langsung di HP tamu.",
    satuan: " per template",
    warna: "bg-kuning-lembut",
    Gambar: GambarBooth,
  },
  {
    id: "galeri",
    nama: "GaleryManten",
    ajakan: "Kumpulkan foto dari HP semua tamu.",
    warna: "bg-hijau-lembut",
    Gambar: GambarGaleri,
  },
  {
    id: "suara",
    nama: "RekaVoice",
    ajakan: "Simpan ucapan tamu dengan suaranya.",
    warna: "bg-biru-lembut",
    Gambar: GambarSuara,
  },
];

// Yang sudah dibayar tidak ditawarkan lagi. d: keadaan checkout undangannya.
export const bisaDitawarkan = (d) =>
  d?.bisa ? DAFTAR.filter(({ id }) => !d[id]?.lunas_pada).map((x) => x.id) : [];

const harga = (d, { id, satuan = "" }) => {
  if (d.terpisah.includes(id)) return "Pembayarannya sedang dicek";
  if (id === "booth" && d.booth)
    return `${d.booth.pilihan.length} template, ${d.termasuk ? "gratis" : rupiah(d.booth.harga)}`;
  if (id === "booth" && d.termasuk) return "Sudah termasuk di paketmu";
  return `${rupiah(d[`harga_${id}`])}${satuan}`;
};

// baru: yang barusan ditambahkan. checkout: undangannya belum dibayar.
export default function TawaranTambahan({
  id,
  d,
  dasar,
  bingkai,
  pasangan,
  baru,
  checkout,
}) {
  const tampil = bisaDitawarkan(d);
  if (!tampil.length) return null;
  const dipilih = tampil.filter((id) => d[id]);
  // Yang belum ditambahkan di depan, supaya langsung terlihat di HP
  const urut = DAFTAR.filter((x) => tampil.includes(x.id)).sort(
    (a, b) => Boolean(d[a.id]) - Boolean(d[b.id]),
  );
  return (
    <section id="tambahan" className="mt-10 scroll-mt-20 lg:scroll-mt-24">
      {d[baru] && TAMBAHAN[baru] && (
        <p
          role="status"
          className="mb-5 flex items-center gap-2.5 rounded-2xl bg-hijau-muda px-4 py-3.5 font-semibold text-hijau-gelap lg:rounded"
        >
          <Check aria-hidden="true" size={20} strokeWidth={3} />
          {TAMBAHAN[baru].nama} sudah masuk ke undanganmu.
        </p>
      )}
      <h2 className="text-2xl leading-tight font-bold tracking-[-0.025em] text-balance">
        {dipilih.length === tampil.length
          ? "Tambahan di undanganmu"
          : dipilih.length
            ? "Mau tambah yang lain?"
            : "Mau tambah apa di hari bahagiamu?"}
      </h2>
      {dipilih.length < tampil.length && (
        <p className="mt-1 text-redup">Pilih yang seru buat tamumu.</p>
      )}
      <ul className="-mx-4 mt-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
        {urut.map((x) => (
          <li
            key={x.id}
            className={`shrink-0 snap-start ${tampil.length > 1 ? "w-[min(76vw,290px)]" : "w-full"} lg:w-auto`}
          >
            <div className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white lg:rounded-lg lg:border lg:border-garis">
              <Link
                href={`${dasar}/${x.id}`}
                aria-label={`${x.nama}. ${x.ajakan}`}
                className={`block outline-offset-[-3px] ${FOKUS}`}
              >
                <span
                  aria-hidden="true"
                  className={`relative block h-46 overflow-hidden ${x.warna}`}
                >
                  <x.Gambar bingkai={bingkai} pasangan={pasangan} />
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-xl leading-tight font-bold tracking-[-0.02em]">
                  {x.nama}
                </h3>
                <p className="mt-1 text-pretty text-redup">{x.ajakan}</p>
                <p className="mt-1.5 mb-4 font-semibold">{harga(d, x)}</p>
                <div className="mt-auto flex flex-wrap gap-2 *:min-h-12 *:flex-1 *:rounded-xl *:px-3! *:whitespace-nowrap lg:*:rounded">
                  <Link
                    href={`/pratinjau/${id}/${x.id}`}
                    aria-label={`Coba ${x.nama}`}
                    className={gayaTombol("garis")}
                  >
                    Coba dulu
                  </Link>
                  {d[x.id] ? (
                    <Link
                      href={`${dasar}/${x.id}`}
                      className={`inline-flex items-center justify-center gap-2 bg-hijau-muda font-bold text-hijau-gelap ${FOKUS}`}
                    >
                      <Check aria-hidden="true" size={19} strokeWidth={3} />
                      Dipasang
                    </Link>
                  ) : (
                    <Link
                      href={`${dasar}/${x.id}`}
                      aria-label={`Jelajahi ${x.nama}`}
                      className={gayaTombol("utama")}
                    >
                      Jelajahi
                      <ArrowRight aria-hidden="true" size={19} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {checkout && dipilih.length > 0 && (
        <Link
          href={`${dasar}/bayar`}
          className={`mt-4 max-sm:w-full ${gayaTombol("utama")}`}
        >
          <ShoppingCart aria-hidden="true" size={20} />
          Lanjut checkout
        </Link>
      )}
    </section>
  );
}
