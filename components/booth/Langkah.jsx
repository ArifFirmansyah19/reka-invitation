import { Check, Folder } from "lucide-react";
import Link from "next/link";
import { Status } from "@/components/admin/Bagian";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { rupiah } from "@/lib/paket";
import { TAMBAHAN } from "@/lib/tambahan";
import { aturTambahan, putusDrive } from "./aksi";

// Langkah menyambungkan Drive dan membayar, sama untuk semua tambahan

const KABAR_DRIVE = {
  ok: "Google Drive tersambung. Foldernya sudah dibuat.",
  izin: "Izin Google Drive belum diberikan. Coba lagi, lalu centang izin untuk file yang dibuat Reka.",
  belum_siap: "Sambungan Google Drive sedang disiapkan admin. Coba lagi nanti.",
};

export const KabarDrive = ({ kabar }) =>
  kabar ? (
    <p
      role={kabar === "ok" ? "status" : "alert"}
      className={`mb-5 rounded-2xl px-5 py-4 font-semibold lg:rounded ${kabar === "ok" ? "bg-hijau-muda text-hijau-gelap" : "bg-kuning-muda text-kuning-tua"}`}
    >
      {KABAR_DRIVE[kabar] ?? "Google Drive belum tersambung. Coba lagi."}
    </p>
  ) : null;

export function Langkah({ nomor, judul, beres, terkunci, children }) {
  return (
    <li
      className={`grid grid-cols-[auto_1fr] gap-x-4 rounded-2xl bg-white p-4 lg:rounded lg:border lg:border-garis lg:p-6 ${terkunci ? "opacity-55" : ""}`}
    >
      <span
        className={`grid size-9 place-items-center rounded-full font-bold ${beres ? "bg-hijau text-white" : "bg-ceri-muda text-ceri"}`}
      >
        {beres ? <Check aria-label="Beres" size={20} strokeWidth={3} /> : nomor}
      </span>
      <div className="min-w-0">
        <h2 className="mt-1 text-xl font-bold tracking-[-0.02em]">{judul}</h2>
        <div className="mt-2">{children}</div>
      </div>
    </li>
  );
}

// s: baris tambahannya dari database, sudah termasuk keadaan Drive-nya
export function LangkahDrive({ nomor, untuk, d, s, admin }) {
  const { isi, folder } = TAMBAHAN[untuk];
  const akun = admin ? "" : d.emailGoogle;
  const sambung = `/drive/sambung?undangan=${d.id}&untuk=${untuk}&dari=${admin ? "admin" : "user"}`;
  return (
    <Langkah nomor={nomor} judul="Google Drive" beres={s.tersambung}>
      {s.tersambung ? (
        <>
          <p className="wrap-anywhere">
            Tersambung ke <strong>{s.email}</strong>. Semua {isi} masuk ke
            folder{" "}
            <strong>
              Pernikahan {d.pasangan}
              {folder && `, ${folder}`}
            </strong>
            .
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={`https://drive.google.com/drive/folders/${s[`folder_${untuk}`] || s.folder}`}
              target="_blank"
              rel="noreferrer"
              className={`gap-2 ${gayaTombol("garis")}`}
            >
              <Folder aria-hidden="true" size={19} />
              Buka folder
            </a>
            <TombolAksi
              aksi={putusDrive}
              data={{ id: d.id }}
              gaya="teks"
              yakin="Foto RekaBooth, pesan suara, dan foto dari tamu berhenti masuk ke Drive ini. Yang sudah ada tidak terhapus. Lanjutkan?"
            >
              Putuskan
            </TombolAksi>
          </div>
        </>
      ) : (
        <>
          <p className={s.putus ? "font-semibold text-ceri" : "text-redup"}>
            {s.putus
              ? `Izinnya terputus, jadi ${isi} tidak bisa masuk. Sambungkan lagi.`
              : `Pilih akun Google untuk menyimpan ${isi}, lalu tekan Izinkan. Reka tidak bisa melihat isi Drive yang lain.`}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {akun && (
              <a
                href={`${sambung}&akun=saya`}
                className={`max-sm:w-full ${gayaTombol("utama")}`}
              >
                <span className="min-w-0 py-1 leading-tight">
                  <span className="block">Pakai akun ini</span>
                  <span className="block text-sm font-normal wrap-anywhere">
                    {akun}
                  </span>
                </span>
              </a>
            )}
            <a
              href={sambung}
              className={`max-sm:w-full ${gayaTombol(akun ? "garis" : "utama")}`}
            >
              {akun ? "Pakai akun Google lain" : "Sambungkan Google Drive"}
            </a>
          </div>
          <p className="mt-3 text-sm text-redup">
            Foldernya dibuat otomatis, jadi tidak perlu menyalin link Drive.
            Cukup sekali untuk RekaBooth, RekaVoice, dan GaleryManten di
            undangan ini.
          </p>
        </>
      )}
    </Langkah>
  );
}

export function LangkahBayar({ nomor, untuk, d, s, dasar, admin }) {
  const bukti = d.pembayaran[0]?.status;
  return (
    <Langkah
      nomor={nomor}
      judul="Pembayaran"
      beres={d.lunas}
      terkunci={!d.lunas && !s.tersambung && d.induk_lunas}
    >
      {d.termasuk ? (
        <p className="text-redup">
          {d.lunas
            ? "Sudah termasuk di undanganmu."
            : `Sudah termasuk. ${TAMBAHAN[untuk].nama} menyala setelah undangannya dibayar.`}
        </p>
      ) : d.lunas ? (
        <p className="text-redup">Lunas, {rupiah(d.harga)}.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="text-2xl font-extrabold tracking-[-0.03em]">
            {rupiah(d.harga)}
          </p>
          {["menunggu", "ditolak"].includes(bukti) && (
            <Status id={bukti === "menunggu" ? "dicek" : bukti} />
          )}
          {(s.tersambung || !d.induk_lunas) && !admin && (
            <Link
              href={
                d.induk_lunas ? `${dasar}/${untuk}/bayar` : `${dasar}/bayar`
              }
              className={gayaTombol("utama")}
            >
              {bukti === "menunggu"
                ? "Lihat pembayaran"
                : d.induk_lunas
                  ? "Bayar"
                  : "Checkout"}
            </Link>
          )}
          {!d.induk_lunas && !admin && !bukti && (
            <p className="w-full text-redup">
              Dibayar sekalian dengan undangannya.
            </p>
          )}
          {!s.tersambung && d.induk_lunas && !admin && (
            <p className="w-full text-redup">
              Bisa dibayar setelah Google Drive tersambung.
            </p>
          )}
          {admin && (
            <TombolAksi
              aksi={aturTambahan}
              data={{ id: d.id, untuk, tindakan: "lunas" }}
              yakin={`Pastikan ${rupiah(d.harga)} sudah masuk. Tandai lunas?`}
            >
              Tandai sudah bayar
            </TombolAksi>
          )}
        </div>
      )}
    </Langkah>
  );
}
