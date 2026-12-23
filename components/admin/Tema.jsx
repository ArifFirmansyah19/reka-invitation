"use client";

import Link from "next/link";
import { useState } from "react";
import Sampul from "@/components/landing/Sampul";
import { FOKUS } from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { Kepala, Kosong } from "./Bagian";
import FormTema from "./FormTema";
import { TombolAksi } from "./Formulir";
import { aturTema, ubahJenis } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";

function Template({ t, statistik, onUbah }) {
  const s = statistik.find((x) => x.tema_id === t.id);
  return (
    <li>
      <div className={t.aktif ? "" : "opacity-45 grayscale"}>
        <Sampul
          tema={t.tampil}
          lubang={t.gelap}
          wanita={CONTOH.wanita.panggilan}
          pria={CONTOH.pria.panggilan}
          tanggal={CONTOH.tanggal}
        />
      </div>
      <h3 className="mt-3 text-lg font-bold tracking-[-0.02em]">{t.nama}</h3>
      <p className="text-sm text-redup">
        {!t.aktif && "Nonaktif. "}Dipakai {s?.undangan ?? 0} undangan, dilihat{" "}
        {s?.tamu ?? 0} tamu
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-4">
        <button
          type="button"
          onClick={onUbah}
          aria-label={`Ubah template ${t.nama}`}
          className={gayaTombol("teks")}
        >
          Ubah
        </button>
        {t.aktif && (
          <Link
            href={`/demo/${t.id}`}
            target="_blank"
            aria-label={`Lihat demo ${t.nama}`}
            className={`${gayaTombol("teks")} ${FOKUS}`}
          >
            Demo
          </Link>
        )}
        <TombolAksi
          aksi={aturTema}
          data={{ id: t.id, tindakan: t.aktif ? "nonaktifkan" : "aktifkan" }}
          gaya="teks"
        >
          {t.aktif ? "Nonaktifkan" : "Aktifkan"}
        </TombolAksi>
        <TombolAksi
          aksi={aturTema}
          data={{ id: t.id, tindakan: "hapus" }}
          gaya="teks"
          yakin={`Hapus template ${t.nama} dari daftar? Undangan yang sudah memakainya tetap jalan.`}
        >
          Hapus
        </TombolAksi>
      </div>
    </li>
  );
}

function Jenis({ nama, daftar, statistik, onUbah, onTambah }) {
  const [ganti, setGanti] = useState(false);
  return (
    <section className="mb-14">
      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-garis pb-3">
        <h2 className="mr-auto text-2xl font-bold tracking-[-0.03em]">
          {nama}{" "}
          <span className="font-normal text-redup">
            {daftar.length} template
          </span>
        </h2>
        <button
          type="button"
          aria-expanded={ganti}
          onClick={() => setGanti(!ganti)}
          className={gayaTombol("teks")}
        >
          Ubah nama jenis
        </button>
        <button
          type="button"
          onClick={onTambah}
          aria-label={`Tambah template ${nama}`}
          className={gayaTombol("teks")}
        >
          Tambah template
        </button>
      </div>
      {ganti && (
        <div className="mb-6 max-w-lg">
          <TombolAksi
            aksi={ubahJenis}
            data={{ lama: nama }}
            isian={
              <input
                name="baru"
                required
                maxLength={40}
                defaultValue={nama}
                aria-label={`Nama baru untuk ${nama}`}
                className={`${KOLOM} sm:w-64!`}
              />
            }
          >
            Simpan nama
          </TombolAksi>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 xl:grid-cols-4">
        {daftar.map((t) => (
          <Template
            key={t.id}
            t={t}
            statistik={statistik}
            onUbah={() => onUbah(t)}
          />
        ))}
      </ul>
    </section>
  );
}

export default function Tema({ tema, lagu, statistik, alamatFoto }) {
  const [dibuka, setDibuka] = useState(null);
  const ada = tema.filter((t) => !t.dihapus_pada);
  const jenis = [...new Set(ada.map((t) => t.kategori))];
  return (
    <>
      <Kepala
        judul={`${jenis.length} jenis tema, ${ada.length} template`}
        aksi={
          <button
            type="button"
            onClick={() => setDibuka({})}
            className={gayaTombol("utama")}
          >
            Tambah template
          </button>
        }
      >
        Perubahan langsung tampil di website. Jenis tema baru dibuat dengan
        menulis namanya saat menambah template.
      </Kepala>
      {ada.length === 0 && <Kosong>Belum ada template.</Kosong>}
      {jenis.map((j) => (
        <Jenis
          key={j}
          nama={j}
          daftar={ada.filter((t) => t.kategori === j)}
          statistik={statistik}
          onUbah={setDibuka}
          onTambah={() => setDibuka({ kategori: j })}
        />
      ))}
      <Dihapus daftar={tema.filter((t) => t.dihapus_pada)} aksi={aturTema} />
      {dibuka && (
        <FormTema
          tema={dibuka}
          lagu={lagu}
          jenis={jenis}
          alamatFoto={alamatFoto}
          onTutup={() => setDibuka(null)}
        />
      )}
    </>
  );
}

export function Dihapus({ daftar, aksi }) {
  if (!daftar.length) return null;
  return (
    <section className="mt-12">
      <h2 className="mb-2 text-xl font-bold tracking-[-0.02em]">
        Sudah dihapus
      </h2>
      <ul className="border-t border-garis">
        {daftar.map((d) => (
          <li
            key={d.id}
            className="flex flex-wrap items-center justify-between gap-x-5 border-b border-garis py-2"
          >
            <span className="font-semibold">{d.nama}</span>
            <TombolAksi
              aksi={aksi}
              data={{ id: d.id, tindakan: "pulihkan" }}
              gaya="teks"
            >
              Pulihkan
            </TombolAksi>
          </li>
        ))}
      </ul>
    </section>
  );
}
