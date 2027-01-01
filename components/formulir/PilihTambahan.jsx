"use client";

import { ExternalLink, Sparkles } from "lucide-react";
import KisiTemplate from "@/components/booth/KisiTemplate";
import Kartu, { KOTAK, Saklar } from "@/components/isian/Kartu";
import { FOKUS } from "@/components/landing/gaya";
import { DAFTAR_TAMBAHAN } from "@/components/pengguna/TawaranTambahan";
import { rupiah } from "@/lib/paket";

const CARA = {
  booth:
    "Tamu berfoto dari HP-nya sendiri, langsung memakai bingkai bertuliskan nama berdua. Hasilnya masuk ke Google Drive kamu.",
  galeri:
    "Tamu scan kode QR di lokasi, lalu mengunggah foto yang mereka ambil. Semuanya terkumpul di satu folder.",
  suara:
    "Tamu merekam ucapan dan doa dari undangan, paling lama satu menit. Rekamannya bisa kamu dengar kapan saja.",
};
const MAKS_TEMPLATE = 10;

// Tambahan yang ditawarkan di formulir. nilai: { booth: [id], suara, galeri }
export default function PilihTambahan({
  nilai,
  onUbah,
  bingkai,
  harga,
  pasangan,
}) {
  const [booth, suara, galeri] = [nilai.booth, nilai.suara, nilai.galeri];
  const nyala = { booth: Boolean(booth), suara, galeri };
  const total =
    (booth?.length ?? 0) * harga.booth +
    (suara ? harga.suara : 0) +
    (galeri ? harga.galeri : 0);
  const ganti = (id, pakai) =>
    onUbah({ ...nilai, [id]: id === "booth" ? (pakai ? [] : null) : pakai });
  return (
    <Kartu
      judul="Mau tambah yang seru?"
      ket="Boleh dilewati. Bisa dicoba dulu sebelum dipilih."
      Ikon={Sparkles}
    >
      <ul className="grid grid-cols-1 gap-4">
        {DAFTAR_TAMBAHAN.map(
          ({ id, nama, ajakan, satuan = "", warna, Gambar }) => (
            <li key={id} className={`min-w-0 ${KOTAK}`}>
              <div className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className={`relative hidden h-30 w-34 shrink-0 overflow-hidden rounded-xl sm:block ${warna}`}
                >
                  <Gambar bingkai={bingkai} pasangan={pasangan} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg leading-tight font-bold">
                        {nama}
                      </h3>
                      <p className="mt-0.5 font-semibold text-ceri">
                        {rupiah(harga[id])}
                        {satuan}
                      </p>
                    </div>
                    <Saklar
                      nyala={Boolean(nyala[id])}
                      label={`Pakai ${nama}`}
                      onGanti={(pakai) => ganti(id, pakai)}
                    />
                  </div>
                  <p className="mt-2 text-pretty">
                    <span className="sr-only">{ajakan} </span>
                    {CARA[id]}
                  </p>
                  <a
                    href={`/demo/${id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-ceri ${FOKUS}`}
                  >
                    Coba {nama}
                    <ExternalLink aria-hidden="true" size={17} />
                  </a>
                </div>
              </div>
              {id === "booth" && booth && (
                <div className="mt-3 border-t border-garis pt-4">
                  <p className="mb-3 font-semibold" role="status">
                    {booth.length
                      ? `${booth.length} template, ${rupiah(booth.length * harga.booth)}`
                      : "Pilih template bingkainya, minimal satu"}
                  </p>
                  <div className="-mx-4 max-h-[70dvh] overflow-x-hidden overflow-y-auto px-4 lg:-mx-5 lg:px-5">
                    <KisiTemplate
                      bingkai={bingkai}
                      pilih={booth}
                      penuh={booth.length >= MAKS_TEMPLATE}
                      pasangan={pasangan}
                      onTekan={(b) =>
                        onUbah({
                          ...nilai,
                          booth: booth.includes(b)
                            ? booth.filter((x) => x !== b)
                            : [...booth, b],
                        })
                      }
                    />
                  </div>
                </div>
              )}
            </li>
          ),
        )}
      </ul>
      {(booth || suara || galeri) && (
        <div className="mt-4 rounded-xl bg-kabut p-4">
          <p className="flex justify-between gap-4 text-lg font-bold">
            Total tambahan <span>{rupiah(total)}</span>
          </p>
          <p className="mt-1 text-pretty text-redup">
            Belum perlu dibayar sekarang. Hasilnya tersimpan di Google Drive
            kamu. Drive-nya disambungkan nanti dari link pratinjau, cukup pakai
            akun Google.
          </p>
        </div>
      )}
    </Kartu>
  );
}
