"use client";

import { useEffect, useState } from "react";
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
import { pesanUndangan } from "./aksi";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const KARTU_PILIH =
  "flex cursor-pointer gap-3.5 rounded border-[1.5px] border-garis bg-white p-4 has-checked:border-ceri has-checked:bg-ceri-muda max-lg:rounded-2xl has-focus-visible:outline-3 has-focus-visible:outline-ceri";

const Bulat = (props) => (
  <input
    type="radio"
    className="mt-0.5 size-5 shrink-0 accent-ceri"
    {...props}
  />
);

export default function BuatUndangan({ tema, paket, awalTema, whatsapp }) {
  const ada = (daftar, id) => daftar.some((x) => x.id === id);
  const [wanita, setWanita] = useState("");
  const [pria, setPria] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [idTema, setIdTema] = useState(ada(tema, awalTema) ? awalTema : "");
  const [cara, setCara] = useState("sendiri");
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
  const bisaAdmin = Boolean(kelas?.dibuatkan_admin);
  const kelasAdmin = paket
    .filter((p) => p.dibuatkan_admin)
    .map((p) => p.nama)
    .join(" atau ");
  const caraJadi = bisaAdmin ? cara : "sendiri";
  return (
    <PilihTemplate
      tema={tema}
      idTema={idTema}
      onPilih={setIdTema}
      data={{ wanita, pria, tanggal }}
    >
      <FormAksi
        aksi={pesanUndangan}
        tombol={caraJadi === "admin" ? "Lanjut isi data" : "Buat undangan"}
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

        <fieldset className="mt-9">
          <legend className={`mb-3 ${JUDUL}`}>
            Siapa yang mengisi undangannya?
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={KARTU_PILIH}>
              <Bulat
                name="cara"
                value="sendiri"
                checked={caraJadi === "sendiri"}
                onChange={() => setCara("sendiri")}
              />
              <span>
                <span className="block font-bold">Saya isi sendiri</span>
                <span className="text-redup">
                  Bebas diubah kapan saja sebelum tayang.
                </span>
              </span>
            </label>
            <label
              className={`${KARTU_PILIH} ${bisaAdmin ? "" : "cursor-default! opacity-55"}`}
            >
              <Bulat
                name="cara"
                value="admin"
                disabled={!bisaAdmin}
                checked={caraJadi === "admin"}
                onChange={() => setCara("admin")}
              />
              <span>
                <span className="block font-bold">Dibuatkan admin</span>
                <span className="text-redup">
                  {bisaAdmin
                    ? `Kamu isi datanya sekali, admin yang menyusun. Termasuk ${kelas.revisi} kali revisi.`
                    : `Pilih tema paket ${kelasAdmin} untuk ini.`}
                </span>
              </span>
            </label>
          </div>
          {caraJadi === "admin" && (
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
          )}
        </fieldset>
        <p className="mt-7 text-redup">
          {caraJadi === "admin"
            ? "Setelah ini, isi nama lengkap, acara, dan foto. Kalau sudah lengkap, kirim ke WhatsApp admin."
            : "Setelah ini masuk ke Keranjang. Checkoutnya kapan saja."}
        </p>
      </FormAksi>
    </PilihTemplate>
  );
}
