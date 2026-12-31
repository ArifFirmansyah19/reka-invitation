import { Check, Folder } from "lucide-react";
import { gayaTombol } from "@/components/admin/gaya";
import { TAMBAHAN } from "@/lib/tambahan";

export const alamatSambung = ({ d, untuk, asal, terpasang }) =>
  `/drive/sambung?${new URLSearchParams({
    undangan: d.id,
    untuk,
    dari: "user",
    ...(asal && { asal }),
    ...(terpasang && { lanjut: "ya" }),
  })}`;

export const DriveTersambung = ({ d, untuk }) => (
  <p className="flex items-start gap-3 rounded-2xl bg-hijau-muda p-4 text-hijau-gelap">
    <Check
      aria-hidden="true"
      size={20}
      strokeWidth={3}
      className="mt-0.5 shrink-0"
    />
    <span className="min-w-0">
      Semua {TAMBAHAN[untuk].isi} masuk ke Google Drive{" "}
      <strong className="wrap-anywhere">{d.drive.email}</strong>.
    </span>
  </p>
);

// Pertanyaan tempat menyimpan. terpasang: tambahannya sudah masuk ke undangan,
// jadi sepulang dari Google langsung ke halaman berikutnya.
export default function TanyaDrive({ d, untuk, asal, terpasang, onNanti }) {
  const sambung = alamatSambung({ d, untuk, asal, terpasang });
  const akun = d.emailGoogle;
  return (
    <>
      <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-kuning-muda text-kuning-tua">
        <Folder aria-hidden="true" size={30} />
      </span>
      <p className="mx-auto mt-4 max-w-[40ch] text-center text-pretty">
        Pilih akun Google-nya, lalu tekan <strong>Izinkan</strong>. Foldernya
        dibuat otomatis.
      </p>
      <div className="mt-5 grid gap-2.5">
        {akun && (
          <a href={`${sambung}&akun=saya`} className={gayaTombol("utama")}>
            <span className="min-w-0 py-1 leading-tight">
              <span className="block">Pakai akun ini</span>
              <span className="block text-sm font-normal wrap-anywhere">
                {akun}
              </span>
            </span>
          </a>
        )}
        <a href={sambung} className={gayaTombol(akun ? "garis" : "utama")}>
          {akun ? "Pakai akun Google lain" : "Pilih akun Google"}
        </a>
        {onNanti && (
          <button
            type="button"
            onClick={onNanti}
            className={gayaTombol("teks")}
          >
            Nanti saja
          </button>
        )}
      </div>
      <p className="mt-4 text-center text-sm text-pretty text-redup">
        Cukup sekali untuk RekaBooth, RekaVoice, dan GaleryManten. Reka tidak
        bisa melihat isi Drive kamu yang lain.
      </p>
    </>
  );
}
