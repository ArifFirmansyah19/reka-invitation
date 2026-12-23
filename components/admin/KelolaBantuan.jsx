"use client";

import { ExternalLink, Pencil, Power, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { IsiJawaban } from "@/components/Bantuan";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { IKUT_PAKET, keTulisan } from "@/lib/bantuan";
import { Kepala } from "./Bagian";
import { Centang, FormAksi, Jendela, Kolom, TombolAksi } from "./Formulir";
import TombolTambah from "./TombolTambah";
import { aturBantuan, simpanBantuan } from "./aksi";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";

const UKURAN = { "aria-hidden": true, size: 20 };

function FormBantuan({ t, kelompok, onTutup }) {
  const [jawab, setJawab] = useState(t.jawab ?? "");
  return (
    <Jendela
      judul={t.tanya ? "Ubah pertanyaan" : "Tambah pertanyaan"}
      onTutup={onTutup}
    >
      <FormAksi
        aksi={simpanBantuan}
        tombol="Simpan pertanyaan"
        onBerhasil={onTutup}
        className="grid gap-4"
      >
        <input type="hidden" name="id" value={t.id ?? ""} />
        <input type="hidden" name="bawaan" value={t.bawaan ?? ""} />
        {IKUT_PAKET.includes(t.bawaan) && (
          <p className="rounded bg-kuning-muda px-4 py-3 text-kuning-tua max-lg:rounded-xl">
            Jawaban bawaannya mengikuti harga dan kelas secara otomatis. Setelah
            kamu ubah, angkanya harus diganti sendiri kalau kelasnya berubah.
          </p>
        )}
        {t.bawaan ? (
          <input type="hidden" name="topik" value={t.topik} />
        ) : (
          <Kolom label="Topik">
            <select name="topik" defaultValue={t.topik} className={KOLOM}>
              {kelompok.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </Kolom>
        )}
        <Kolom label="Pertanyaan">
          <input
            name="tanya"
            required
            maxLength={160}
            defaultValue={t.tanya}
            placeholder="Misalnya: Bisa bayar pakai kartu kredit?"
            className={KOLOM}
          />
        </Kolom>
        <Kolom
          label="Jawaban"
          ket="Tekan Enter untuk paragraf baru. Untuk langkah berurutan, awali baris dengan 1. lalu 2. dan seterusnya. Link https:// otomatis bisa ditekan."
        >
          <textarea
            name="jawab"
            required
            rows={9}
            maxLength={4000}
            value={jawab}
            onChange={(e) => setJawab(e.target.value)}
            className={KOLOM}
          />
        </Kolom>
        {jawab.trim() && (
          <div>
            <p className="mb-1.5 font-semibold">Tampilannya nanti</p>
            <div className="rounded border border-garis p-4 max-lg:rounded-xl">
              <IsiJawaban jawab={jawab} />
            </div>
          </div>
        )}
        <Centang
          nama="aktif"
          label="Tampil di halaman Bantuan"
          defaultChecked={t.aktif ?? true}
        />
      </FormAksi>
    </Jendela>
  );
}

function Satu({ t, onUbah }) {
  const data = { id: t.id ?? "", bawaan: t.bawaan ?? "", topik: t.topik };
  const ket = [
    !t.bawaan && "Tambahan",
    t.diubah && "Sudah diubah",
    !t.aktif && "Disembunyikan",
  ].filter(Boolean);
  return (
    <li className="flex items-center gap-3 border-b border-garis py-2.5">
      <div className={`mr-auto min-w-0 ${t.aktif ? "" : "text-redup"}`}>
        <p className="font-semibold">{t.tanya}</p>
        {ket.length > 0 && (
          <p className="text-sm text-redup">{ket.join(", ")}</p>
        )}
      </div>
      <div
        role="group"
        aria-label={`Pilihan untuk ${t.tanya}`}
        className="-mr-2.5 flex shrink-0 items-center"
      >
        <button
          type="button"
          onClick={onUbah}
          aria-label={`Ubah ${t.tanya}`}
          title="Ubah"
          className={gayaTombol("ikon")}
        >
          <Pencil {...UKURAN} />
        </button>
        <TombolAksi
          aksi={aturBantuan}
          data={{ ...data, tindakan: t.aktif ? "nonaktifkan" : "aktifkan" }}
          gaya="ikon"
          label={`${t.aktif ? "Sembunyikan" : "Tampilkan"} ${t.tanya}`}
        >
          <Power
            {...UKURAN}
            strokeWidth={2.4}
            className={t.aktif ? "text-hijau" : "text-tepi"}
          />
        </TombolAksi>
        {t.diubah && (
          <TombolAksi
            aksi={aturBantuan}
            data={{ ...data, tindakan: "hapus" }}
            gaya="ikon"
            label={`Kembalikan ${t.tanya} ke jawaban bawaan`}
            yakin="Kembalikan ke pertanyaan dan jawaban bawaan? Perubahanmu dihapus."
          >
            <RotateCcw {...UKURAN} />
          </TombolAksi>
        )}
        {!t.bawaan && (
          <TombolAksi
            aksi={aturBantuan}
            data={{ ...data, tindakan: "hapus" }}
            gaya="ikon"
            label={`Hapus ${t.tanya}`}
            yakin={`Hapus "${t.tanya}"? Tidak bisa dikembalikan.`}
          >
            <Trash2 {...UKURAN} className="text-ceri" />
          </TombolAksi>
        )}
      </div>
    </li>
  );
}

export default function KelolaBantuan({ kelompok, baris }) {
  const [dibuka, setDibuka] = useState(null);
  const semua = kelompok.map((k) => ({
    ...k,
    isi: [
      ...k.isi.map((t) => {
        const b = baris.find((x) => x.bawaan === t.id);
        const diubah = Boolean(b?.jawab);
        return {
          id: b?.id,
          bawaan: t.id,
          topik: k.id,
          tanya: diubah ? b.tanya : t.tanya,
          jawab: diubah ? b.jawab : keTulisan(t),
          aktif: b?.aktif ?? true,
          diubah,
        };
      }),
      ...baris.filter((b) => !b.bawaan && b.topik === k.id),
    ],
  }));
  return (
    <>
      <Kepala
        judul="Bantuan"
        aksi={
          <TombolTambah
            apa="pertanyaan"
            onClick={() => setDibuka({ topik: kelompok[0].id })}
          />
        }
      >
        Pertanyaan yang tampil di halaman Bantuan. Yang bawaan bisa diubah atau
        disembunyikan, dan kamu bisa menambah pertanyaan sendiri.
      </Kepala>
      <Link
        href="/bantuan"
        target="_blank"
        className={`-mt-3 mb-6 gap-2 ${TAUTAN} ${FOKUS}`}
      >
        <ExternalLink aria-hidden="true" size={18} />
        Lihat halaman Bantuan
      </Link>
      {semua.map((k) => (
        <section key={k.id} className="mb-9">
          <h2 className="mb-2 text-xl font-bold tracking-[-0.02em]">
            {k.nama}
          </h2>
          <ul className={DAFTAR}>
            {k.isi.map((t) => (
              <Satu key={t.bawaan ?? t.id} t={t} onUbah={() => setDibuka(t)} />
            ))}
          </ul>
        </section>
      ))}
      {dibuka && (
        <FormBantuan
          t={dibuka}
          kelompok={kelompok}
          onTutup={() => setDibuka(null)}
        />
      )}
    </>
  );
}
