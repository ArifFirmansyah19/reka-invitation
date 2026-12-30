"use client";

import { Pencil, Power, Trash2 } from "lucide-react";
import { useState } from "react";
import { AGAMA } from "@/lib/kutipan";
import { Kepala } from "./Bagian";
import { Centang, FormAksi, Jendela, Kolom, TombolAksi } from "./Formulir";
import TombolTambah from "./TombolTambah";
import { aturKutipan, simpanKutipan } from "./aksi";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";

const UKURAN = { "aria-hidden": true, size: 20 };

const FormKutipan = ({ k, onTutup }) => (
  <Jendela judul={k.id ? "Ubah kutipan" : "Tambah kutipan"} onTutup={onTutup}>
    <FormAksi
      aksi={simpanKutipan}
      tombol="Simpan kutipan"
      onBerhasil={onTutup}
      className="grid gap-4"
    >
      <input type="hidden" name="id" value={k.id ?? ""} />
      <Kolom label="Untuk agama">
        <select name="agama" defaultValue={k.agama} className={KOLOM}>
          {AGAMA.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </Kolom>
      <Kolom label="Isi kutipan" ket="Paling banyak 400 huruf.">
        <textarea
          name="teks"
          required
          rows={5}
          maxLength={400}
          defaultValue={k.teks}
          className={KOLOM}
        />
      </Kolom>
      <Kolom
        label="Tulisan Arab"
        ket="Untuk ayat dan hadis, boleh dikosongkan. Pengantin bisa memilih menampilkan Arabnya, artinya, atau keduanya."
      >
        <textarea
          name="arab"
          rows={3}
          maxLength={700}
          dir="rtl"
          lang="ar"
          defaultValue={k.arab}
          className={`font-[family-name:var(--font-arab)] text-[23px] leading-[1.9]! ${KOLOM}`}
        />
      </Kolom>
      <Kolom label="Sumber" ket="Boleh dikosongkan.">
        <input
          name="sumber"
          maxLength={80}
          defaultValue={k.sumber}
          placeholder="Contoh: QS. Ar-Rum: 21"
          className={KOLOM}
        />
      </Kolom>
      <Centang
        nama="aktif"
        label="Bisa dipilih pengantin"
        defaultChecked={k.aktif ?? true}
      />
    </FormAksi>
  </Jendela>
);

export default function KelolaKutipan({ kutipan }) {
  const [form, setForm] = useState(null);
  return (
    <>
      <Kepala
        judul="Kutipan"
        aksi={
          <TombolTambah
            apa="kutipan"
            onClick={() => setForm({ agama: AGAMA[0] })}
          />
        }
      >
        Ayat dan kutipan yang tinggal dipilih pengantin saat mengisi undangan.
        Mengubahnya di sini tidak mengubah undangan yang sudah memakainya.
      </Kepala>
      {AGAMA.map((agama) => {
        const isi = kutipan.filter((k) => k.agama === agama);
        return (
          isi.length > 0 && (
            <section key={agama} className="mb-9">
              <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
                {agama}
              </h2>
              <ul className={DAFTAR}>
                {isi.map((k) => (
                  <li
                    key={k.id}
                    className="flex items-center gap-3 border-b border-garis py-3"
                  >
                    <div
                      className={`mr-auto min-w-0 ${k.aktif ? "" : "text-redup"}`}
                    >
                      {k.arab && (
                        <p
                          lang="ar"
                          dir="rtl"
                          className="mb-1.5 w-fit max-w-[34em] text-right font-[family-name:var(--font-arab)] text-[23px] leading-[1.95]"
                        >
                          {k.arab}
                        </p>
                      )}
                      <p className="max-w-[70ch]">{k.teks}</p>
                      <p className="mt-0.5 text-sm font-semibold">
                        {[k.sumber, !k.aktif && "Disembunyikan"]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <div className="-mr-2.5 flex shrink-0 items-center max-sm:flex-col">
                      <button
                        type="button"
                        onClick={() => setForm(k)}
                        aria-label={`Ubah ${k.sumber || k.teks.slice(0, 30)}`}
                        title="Ubah"
                        className={gayaTombol("ikon")}
                      >
                        <Pencil {...UKURAN} />
                      </button>
                      <TombolAksi
                        aksi={aturKutipan}
                        data={{
                          id: k.id,
                          tindakan: k.aktif ? "nonaktifkan" : "aktifkan",
                        }}
                        gaya="ikon"
                        label={`${k.aktif ? "Sembunyikan" : "Tampilkan"} ${k.sumber || k.teks.slice(0, 30)}`}
                      >
                        <Power
                          {...UKURAN}
                          strokeWidth={2.4}
                          className={k.aktif ? "text-hijau" : "text-tepi"}
                        />
                      </TombolAksi>
                      <TombolAksi
                        aksi={aturKutipan}
                        data={{ id: k.id, tindakan: "hapus" }}
                        gaya="ikon"
                        label={`Hapus ${k.sumber || k.teks.slice(0, 30)}`}
                        yakin="Hapus kutipan ini dari pilihan? Undangan yang sudah memakainya tidak berubah."
                      >
                        <Trash2 {...UKURAN} />
                      </TombolAksi>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
      {form && <FormKutipan k={form} onTutup={() => setForm(null)} />}
    </>
  );
}
