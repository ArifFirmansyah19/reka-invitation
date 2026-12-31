import { Aperture, Images, Mic, QrCode } from "lucide-react";
import Link from "next/link";
import { gayaTombol } from "@/components/admin/gaya";
import { TAMBAHAN } from "@/lib/tambahan";

const ISI = {
  galeri: {
    Ikon: Images,
    satuan: "foto dari tamu",
    warna: "bg-hijau-muda text-hijau-tua",
  },
  booth: {
    Ikon: Aperture,
    satuan: "foto RekaBooth",
    warna: "bg-kuning-muda text-kuning-tua",
  },
  suara: {
    Ikon: Mic,
    satuan: "pesan suara",
    warna: "bg-biru-muda text-biru-tua",
  },
};

// Tambahan yang sudah dibayar, atau RekaBooth yang termasuk paketnya
export const sudahPunya = (d, lunas) =>
  Object.keys(ISI).filter(
    (id) =>
      d?.[id]?.lunas_pada ||
      (id === "booth" && d?.termasuk && d.booth && lunas),
  );

// Semua yang sudah dibeli, kumpul di satu tempat. Kode QR-nya bisa diunduh lagi
// kapan saja.
export default function SiapHariH({ id, d, punya }) {
  return (
    <section className="mb-10 rounded-2xl bg-white p-5 lg:rounded-lg lg:border lg:border-garis lg:p-6">
      <h2 className="text-2xl leading-tight font-bold tracking-[-0.025em]">
        Siap untuk hari H
      </h2>
      {!d.drive.tersambung && (
        <p className="mt-3 rounded-xl bg-kuning-muda px-4 py-3 text-kuning-tua">
          Google Drive belum disambungkan, jadi kiriman tamu belum bisa masuk.{" "}
          <Link
            href={`/user/undangan/${id}/${punya[0]}`}
            className="font-bold text-tinta"
          >
            Sambungkan sekarang
          </Link>
        </p>
      )}
      <ul className="mt-2">
        {punya.map((x) => {
          const { Ikon, satuan, warna } = ISI[x];
          const jumlah = d.jumlah[x];
          return (
            <li
              key={x}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-garis py-4 last:border-0 last:pb-0"
            >
              <span
                className={`grid size-12 shrink-0 place-items-center rounded-xl ${warna}`}
              >
                <Ikon aria-hidden="true" size={24} />
              </span>
              <div className="min-w-36 flex-1">
                <h3 className="text-lg leading-tight font-bold">
                  {TAMBAHAN[x].nama}
                </h3>
                <p className="text-redup">
                  {jumlah ? `${jumlah} ${satuan}` : `Belum ada ${satuan}`}
                </p>
              </div>
              <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">
                {x !== "suara" && (
                  <Link
                    href={`/qr/${id}${x === "galeri" ? "/galeri" : ""}`}
                    aria-label={`Unduh kode QR ${TAMBAHAN[x].nama}`}
                    className={gayaTombol("utama")}
                  >
                    <QrCode aria-hidden="true" size={19} />
                    Kode QR
                  </Link>
                )}
                <Link
                  href={`/user/undangan/${id}/${x}`}
                  aria-label={`Lihat ${TAMBAHAN[x].nama}`}
                  className={gayaTombol("garis")}
                >
                  {x === "suara" ? "Dengarkan" : "Lihat"}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
