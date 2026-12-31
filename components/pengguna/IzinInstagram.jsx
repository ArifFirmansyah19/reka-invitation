import { Camera } from "lucide-react";
import { TombolAksi } from "@/components/admin/Formulir";
import { izinFeedSaya } from "./aksi";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";

function Jawab({ id, boleh, gaya, children }) {
  return (
    <TombolAksi aksi={izinFeedSaya} data={{ id, boleh }} gaya={gaya}>
      {children}
    </TombolAksi>
  );
}

// Izin memakai satu foto undangan di Instagram Reka. Sebelum dijawab
// disorot di bagian atas halaman. Sesudahnya cukup kecil di samping, untuk
// yang berubah pikiran.
export default function IzinInstagram({ id, boleh }) {
  if (typeof boleh !== "boolean")
    return (
      <section className="mb-10 flex gap-4 rounded-2xl bg-ceri-lembut p-5 lg:items-center lg:gap-6 lg:rounded-lg lg:p-6">
        <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-white text-ceri max-sm:hidden">
          <Camera aria-hidden="true" size={26} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h2 className="text-2xl leading-tight font-bold tracking-[-0.025em] text-balance">
              Boleh fotomu tampil di Instagram Reka?
            </h2>
            <p className="mt-1.5 max-w-[56ch] text-pretty">
              Cukup satu foto, dengan nama panggilan dan bulan acaranya. Bisa
              kamu ubah kapan saja.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Jawab id={id} boleh="ya" gaya="utama">
              Boleh
            </Jawab>
            <Jawab id={id} boleh="tidak">
              Tidak
            </Jawab>
          </div>
        </div>
      </section>
    );
  return (
    <section>
      <h2 className={JUDUL}>Tampil di Instagram Reka</h2>
      <p className="mt-1 mb-4 text-redup">
        {boleh
          ? "Kamu mengizinkan. Terima kasih! Yang tampil hanya foto, nama panggilan, dan bulan acaranya."
          : "Kamu tidak mengizinkan. Fotomu tidak akan kami tampilkan."}
      </p>
      {boleh ? (
        <Jawab id={id} boleh="tidak" gaya="teks">
          Jangan tampilkan lagi
        </Jawab>
      ) : (
        <Jawab id={id} boleh="ya">
          Jadi boleh
        </Jawab>
      )}
    </section>
  );
}
