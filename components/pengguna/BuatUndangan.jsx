"use client";

import { rapikanNama } from "@/lib/nama";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FormAksi, Kolom } from "@/components/admin/Formulir";
import PilihTemplate from "@/components/admin/PilihTemplate";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import {
  adaIsinya,
  ambilDraf,
  hapusDraf,
  saring,
  tandaiDraf,
} from "@/lib/draf";
import { FOKUS } from "@/components/landing/gaya";
import { pesanUndangan } from "./aksi";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
// Untuk pelanggan yang minta undangannya dibuatkan. Hanya tema dari paket yang
// termasuk jasa admin yang ditampilkan.
export default function BuatUndangan({
  tema: semua,
  paket,
  awalTema,
  whatsapp,
}) {
  const tema = useMemo(
    () =>
      semua.filter(
        (t) => paket.find((p) => p.id === t.tarif.kelas.id)?.dibuatkan_admin,
      ),
    [semua, paket],
  );
  const ada = (daftar, id) => daftar.some((x) => x.id === id);
  const [wanita, setWanita] = useState("");
  const [pria, setPria] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [idTema, setIdTema] = useState(ada(tema, awalTema) ? awalTema : "");
  // Isian dari halaman coba, kalau ada
  const [draf, setDraf] = useState(null);
  useEffect(() => {
    let batal = false;
    ambilDraf().then((d) => {
      const s = d && saring(d.baris);
      if (batal || !s || !adaIsinya(s)) return;
      setDraf(s);
      setWanita((x) => x || s.wanita);
      setPria((x) => x || s.pria);
      setTanggal((x) => x || s.tanggal);
      setIdTema((x) => x || (tema.some((t) => t.id === d.idTema) && d.idTema));
    });
    return () => {
      batal = true;
    };
  }, [tema]);
  const buangDraf = () => {
    hapusDraf();
    setDraf(null);
    setWanita("");
    setPria("");
    setTanggal("");
  };
  const idKelas = tema.find((t) => t.id === idTema)?.tarif.kelas.id;
  const kelas = paket.find((p) => p.id === idKelas);
  return (
    <>
      <Link
        href="/user/buat"
        className={`mb-5 inline-flex min-h-11 items-center font-semibold text-ceri ${FOKUS}`}
      >
        Isi sendiri saja
      </Link>
      <PilihTemplate
        tema={tema}
        idTema={idTema}
        onPilih={setIdTema}
        data={{ wanita, pria, tanggal }}
      >
        <FormAksi
          aksi={pesanUndangan}
          tombol="Lanjut isi data"
          siapkan={() => draf && tandaiDraf()}
          className="max-w-4xl"
        >
          <input type="hidden" name="tema_id" value={idTema} />
          {draf && (
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-hijau-muda p-4 text-hijau-tua">
              <p className="min-w-0 flex-1 basis-60 font-semibold">
                Isianmu dari halaman Coba isi ikut dipakai. Foto dan isi lainnya
                menyusul setelah undangannya dibuat.
              </p>
              <button
                type="button"
                onClick={buangDraf}
                className={gayaTombol("teks")}
              >
                Tidak usah
              </button>
            </div>
          )}
          <section className="grid grid-cols-2 gap-x-4 gap-y-4">
            <h2 className={`col-span-2 ${JUDUL}`}>Mempelai dan tanggal</h2>
            <Kolom label="Panggilan wanita">
              <input
                name="wanita"
                required
                maxLength={20}
                placeholder="Alfina"
                value={wanita}
                onChange={(e) => setWanita(e.target.value)}
                onBlur={rapikanNama((e) => setWanita(e.target.value))}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Panggilan pria">
              <input
                name="pria"
                required
                maxLength={20}
                placeholder="Arif"
                value={pria}
                onChange={(e) => setPria(e.target.value)}
                onBlur={rapikanNama((e) => setPria(e.target.value))}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Tanggal acara" className="col-span-2 sm:col-span-1">
              <input
                name="tanggal"
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className={KOLOM}
              />
            </Kolom>
          </section>

          <input type="hidden" name="cara" value="admin" />
          <p className="mt-7 max-w-[56ch] text-redup">
            Kamu isi datanya sekali, admin yang menyusun. Termasuk{" "}
            {kelas?.revisi} kali revisi.
          </p>
          <div className="mt-4 grid gap-4">
            <Kolom label="Nomor WhatsApp kamu">
              <input
                name="whatsapp"
                type="tel"
                required
                autoComplete="tel"
                placeholder="0812 3456 7890"
                defaultValue={whatsapp && `+${whatsapp}`}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Permintaan khusus" ket="Boleh dikosongkan.">
              <textarea
                name="permintaan"
                rows={3}
                maxLength={1500}
                className={KOLOM}
              />
            </Kolom>
          </div>
          <p className="mt-7 text-redup">
            Setelah ini, isi nama lengkap, acara, dan foto. Kalau sudah lengkap,
            kirim ke WhatsApp admin.
          </p>
        </FormAksi>
      </PilihTemplate>
    </>
  );
}
