import { Check, Folder } from "lucide-react";
import { gayaTombol } from "@/components/admin/gaya";
import { KabarDrive } from "@/components/booth/Langkah";
import { TAMBAHAN } from "@/lib/tambahan";

const sebut = (daftar) =>
  daftar
    .map((id) => TAMBAHAN[id].nama)
    .join(", ")
    .replace(/, ([^,]*)$/, " dan $1");

// Menyambungkan Google Drive dari link pratinjau, tanpa akun Reka
export default function SambungDrive({ kode, drive, kabar, tambahan }) {
  if (!tambahan.length) return null;
  return (
    <div>
      <KabarDrive kabar={kabar} />
      {drive ? (
        <p className="flex items-start gap-3 rounded-2xl bg-hijau-muda p-4 text-hijau-gelap">
          <Check
            aria-hidden="true"
            size={20}
            strokeWidth={3}
            className="mt-0.5 shrink-0"
          />
          <span className="min-w-0">
            Hasil {sebut(tambahan)} masuk ke Google Drive{" "}
            <strong className="wrap-anywhere">{drive}</strong>. Mau ganti akun?
            Kabari admin.
          </span>
        </p>
      ) : (
        <div className="rounded-2xl bg-kuning-muda p-4 text-kuning-tua lg:rounded-lg">
          <p className="flex items-center gap-2.5 text-lg font-bold">
            <Folder aria-hidden="true" size={22} className="shrink-0" />
            Sambungkan Google Drive
          </p>
          <p className="mt-1 text-pretty">
            Hasil {sebut(tambahan)} tersimpan di Google Drive kamu. Cukup
            sekali, tanpa akun Reka.
          </p>
          <a
            href={`/drive/sambung?pratinjau=${kode}`}
            className={`mt-3.5 w-full ${gayaTombol("utama")}`}
          >
            Pilih akun Google
          </a>
          <p className="mt-2.5 text-sm">
            Reka hanya bisa membuka folder yang dibuatnya sendiri.
          </p>
        </div>
      )}
    </div>
  );
}
