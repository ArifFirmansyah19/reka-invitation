"use client";

import { CircleCheckBig, Clock3, Folder, PencilLine } from "lucide-react";
import { startTransition } from "react";
import IkonWa from "@/components/IkonWa";
import { aturPratinjau } from "@/components/formulir/aksi";
import { bagikanWhatsApp } from "@/lib/kontak";
import { pesanPratinjau } from "@/lib/pesanAdmin";
import { TAMBAHAN } from "@/lib/tambahan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { TombolAksi } from "./Formulir";
import SalinTeks from "./SalinTeks";
import { TOMBOL_WA } from "./gaya";

const tanggal = (saat) => uraiTanggal(hariJakarta(saat)).pendek;

const KEADAAN = {
  baru: [Clock3, "Belum dikirim ke pemesan", "bg-kabut text-tinta"],
  tunggu: [Clock3, "Menunggu jawaban pemesan", "bg-kabut text-tinta"],
  revisi: [
    PencilLine,
    "Pemesan minta revisi",
    "bg-kuning-muda text-kuning-tua",
  ],
  cocok: [
    CircleCheckBig,
    "Sudah cocok. Isi nominal, lalu publikasikan.",
    "bg-hijau-muda text-hijau-tua",
  ],
};

// Pemesan melihat hasilnya dari link ini, tanpa akun. Linknya tidak berubah
// walaupun isinya direvisi berkali-kali.
export default function KartuPratinjau({ u, alamat, drive }) {
  const { pesanan, tanggapan } = u;
  const [akhir] = tanggapan;
  const terbuka = tanggapan.filter((t) => !t.cocok && !t.selesai_pada);
  const keadaan = akhir?.cocok
    ? "cocok"
    : terbuka.length
      ? "revisi"
      : u.pratinjau.dikirim_pada
        ? "tunggu"
        : "baru";
  const [Ikon, tulisan, warna] = KEADAAN[keadaan];
  const direvisi = tanggapan.some((t) => !t.cocok);
  const pesan = pesanPratinjau({
    nama: pesanan.nama,
    pasangan: `${u.wanita} & ${u.pria}`,
    alamat,
    revisi: direvisi && !terbuka.length,
  });
  const dipilih = ["booth", "suara", "galeri"].filter((id) => u[id]);
  return (
    <section className="rounded-2xl bg-white p-5 lg:rounded-lg lg:border lg:border-garis">
      <h2 className="text-xl font-bold tracking-[-0.02em]">
        Pratinjau pemesan
      </h2>
      <p
        className={`mt-3 flex items-center gap-2.5 rounded-xl px-3.5 py-3 font-semibold ${warna}`}
      >
        <Ikon aria-hidden="true" size={20} className="shrink-0" />
        {tulisan}
      </p>
      {terbuka.length > 0 && (
        <>
          <ul className="mt-3 grid gap-2.5">
            {terbuka.map((t) => (
              <li key={t.id} className="rounded-xl border border-garis p-3.5">
                <p className="whitespace-pre-line wrap-anywhere">{t.isi}</p>
                <p className="mt-1 text-sm text-redup">
                  {tanggal(t.dibuat_pada)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-3 [&_:is(form,button)]:w-full">
            <TombolAksi
              aksi={aturPratinjau}
              data={{ id: u.id, tindakan: "selesai" }}
              gaya="utama"
            >
              Tandai sudah direvisi
            </TombolAksi>
          </div>
        </>
      )}
      <div className="mt-3 grid gap-2.5">
        {!terbuka.length && (
          <a
            href={bagikanWhatsApp(pesanan.whatsapp, pesan)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              const isi = new FormData();
              isi.set("id", u.id);
              isi.set("tindakan", "kirim");
              startTransition(async () => {
                await aturPratinjau(null, isi);
              });
            }}
            className={TOMBOL_WA}
          >
            <IkonWa className="size-5.5 shrink-0" />
            {direvisi ? "Kabari revisinya selesai" : "Kirim ke WA pemesan"}
          </a>
        )}
        <SalinTeks nilai={alamat}>Salin link pratinjau</SalinTeks>
      </div>
      {dipilih.length > 0 && (
        <p className="mt-4 flex items-start gap-2.5 border-t border-garis pt-4">
          <Folder
            aria-hidden="true"
            size={20}
            className={`mt-0.5 shrink-0 ${drive?.tersambung ? "text-hijau" : "text-kuning-tua"}`}
          />
          <span className="min-w-0">
            {dipilih.map((id) => TAMBAHAN[id].nama).join(", ")}.{" "}
            {drive?.tersambung ? (
              <>
                Drive tersambung ke{" "}
                <strong className="wrap-anywhere">{drive.email}</strong>.
              </>
            ) : (
              "Drive pemesan belum tersambung. Dia bisa menyambungkannya dari link pratinjau."
            )}
          </span>
        </p>
      )}
    </section>
  );
}
