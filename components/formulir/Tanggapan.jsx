"use client";

import { Check, MessageSquareText, PencilLine, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FormAksi, Jendela, TombolAksi } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { TAMBAHAN } from "@/lib/tambahan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import SambungDrive from "./SambungDrive";
import { tanggapiPratinjau } from "./aksi";

const tanggal = (saat) => uraiTanggal(hariJakarta(saat)).pendek;

function Riwayat({ riwayat }) {
  const revisi = riwayat.filter((r) => !r.cocok);
  return revisi.length ? (
    <section className="mt-6 border-t border-garis pt-5">
      <h3 className="font-bold">Permintaanmu</h3>
      <ul className="mt-2 grid gap-2.5">
        {revisi.map((r, i) => (
          <li key={i} className="rounded-xl bg-kabut p-3.5">
            <p className="whitespace-pre-line wrap-anywhere">{r.isi}</p>
            <p
              className={`mt-1 text-sm font-semibold ${r.selesai ? "text-hijau-tua" : "text-kuning-tua"}`}
            >
              {tanggal(r.dibuat_pada)},{" "}
              {r.selesai ? "sudah direvisi" : "sedang dikerjakan admin"}
            </p>
          </li>
        ))}
      </ul>
    </section>
  ) : null;
}

// Bilah di atas pratinjau yang dibuka pemesan, dan jendela untuk menjawabnya
export default function Tanggapan({
  kode,
  pasangan,
  tambahan,
  drive,
  kabar,
  riwayat,
  contohFoto,
}) {
  // Sepulang dari Google, jendelanya dibuka lagi supaya hasilnya terlihat
  const [buka, setBuka] = useState(Boolean(kabar));
  const [revisi, setRevisi] = useState(false);
  const akhir = riwayat[0];
  const status = !akhir
    ? "Cek dulu, sudah pas belum?"
    : akhir.cocok
      ? "Sudah cocok"
      : akhir.selesai
        ? "Revisinya sudah selesai"
        : "Revisi dikerjakan admin";
  const tutup = () => {
    setBuka(false);
    setRevisi(false);
  };
  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 bg-white pt-[env(safe-area-inset-top)] text-tinta shadow-[0_1px_12px_rgb(0_0_0/0.25)]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-3 py-2">
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-bold">{pasangan}</span>
            <span className="block truncate text-sm text-redup">{status}</span>
          </p>
          <button
            type="button"
            onClick={() => setBuka(true)}
            className={`min-h-11! shrink-0 gap-2 px-4! ${gayaTombol("utama")}`}
          >
            <MessageSquareText aria-hidden="true" size={18} />
            Beri tanggapan
          </button>
        </div>
      </div>
      {buka && (
        <Jendela judul="Bagaimana undangannya?" onTutup={tutup}>
          {contohFoto && (
            <p className="mb-4 rounded-xl bg-kuning-muda p-3.5 text-kuning-tua">
              Fotonya masih contoh. Admin akan menggantinya dengan fotomu.
            </p>
          )}
          {akhir?.cocok && !revisi && (
            <p className="mb-4 flex items-center gap-2.5 rounded-xl bg-hijau-muda p-3.5 font-semibold text-hijau-tua">
              <Check
                aria-hidden="true"
                size={20}
                strokeWidth={3}
                className="shrink-0"
              />
              Kamu sudah bilang cocok. Admin akan menghubungimu.
            </p>
          )}
          {revisi ? (
            <FormAksi
              aksi={tanggapiPratinjau}
              tombol="Kirim ke admin"
              proses="Mengirim"
              onBerhasil={() => setRevisi(false)}
            >
              <input type="hidden" name="kode" value={kode} />
              <label className="flex flex-col gap-1.5">
                <span className="font-semibold">Apa yang mau diubah?</span>
                <textarea
                  name="isi"
                  rows={5}
                  required
                  minLength={3}
                  maxLength={1500}
                  placeholder="Contoh: nama ayah kurang gelar H., dan foto sampulnya ganti yang berdua."
                  className={KOLOM}
                />
              </label>
              <button
                type="button"
                onClick={() => setRevisi(false)}
                className={`mt-1 min-h-11 cursor-pointer font-semibold text-redup ${FOKUS}`}
              >
                Kembali
              </button>
            </FormAksi>
          ) : (
            <div className="grid gap-2.5 [&_:is(form,button)]:w-full">
              {!akhir?.cocok && (
                <TombolAksi
                  aksi={tanggapiPratinjau}
                  data={{ kode, cocok: "ya" }}
                  gaya="utama"
                  yakin="Nama, tanggal, jam, dan alamatnya sudah benar semua?"
                >
                  <Check aria-hidden="true" size={20} strokeWidth={3} />
                  Sudah cocok
                </TombolAksi>
              )}
              <button
                type="button"
                onClick={() => setRevisi(true)}
                className={gayaTombol("garis")}
              >
                <PencilLine aria-hidden="true" size={19} />
                Minta revisi
              </button>
            </div>
          )}
          {tambahan.length > 0 && !revisi && (
            <section className="mt-6 border-t border-garis pt-5">
              <h3 className="mb-2.5 font-bold">Tambahan yang kamu pilih</h3>
              <ul className="mb-4 grid gap-2">
                {tambahan.map((id) => (
                  <li key={id}>
                    <Link
                      href={`/lihat/${kode}/${id}`}
                      className={`flex min-h-13 items-center gap-3 rounded-xl bg-kabut px-4 font-semibold hover:bg-garis ${FOKUS}`}
                    >
                      <Play
                        aria-hidden="true"
                        size={17}
                        fill="currentColor"
                        className="shrink-0 text-ceri"
                      />
                      Coba {TAMBAHAN[id].nama}
                    </Link>
                  </li>
                ))}
              </ul>
              <SambungDrive
                kode={kode}
                drive={drive}
                kabar={kabar}
                tambahan={tambahan}
              />
            </section>
          )}
          {!revisi && <Riwayat riwayat={riwayat} />}
        </Jendela>
      )}
    </>
  );
}
