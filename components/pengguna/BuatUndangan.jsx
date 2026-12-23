"use client";

import { useState } from "react";
import { FormAksi, Kolom } from "@/components/admin/Formulir";
import PilihTemplate from "@/components/admin/PilihTemplate";
import { KOLOM } from "@/components/admin/gaya";
import { rupiah } from "@/lib/paket";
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

export default function BuatUndangan({ tema, paket, awalTema, awalPaket }) {
  const ada = (daftar, id) => daftar.some((x) => x.id === id);
  const [wanita, setWanita] = useState("");
  const [pria, setPria] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [idTema, setIdTema] = useState(ada(tema, awalTema) ? awalTema : "");
  const [idPaket, setIdPaket] = useState(
    ada(paket, awalPaket)
      ? awalPaket
      : (paket.find((p) => p.utama) ?? paket[0]).id,
  );
  const [cara, setCara] = useState("sendiri");
  const terpilih = paket.find((p) => p.id === idPaket);
  const bisaAdmin = terpilih.dibuatkan_admin;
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
        tombol="Buat undangan"
        className="max-w-4xl"
      >
        <input type="hidden" name="tema_id" value={idTema} />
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
          <legend className={JUDUL}>Paket</legend>
          <p className="mt-1 mb-3 text-redup">
            Bayarnya nanti, saat undangan mau ditayangkan.
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            {paket.map((p) => (
              <label key={p.id} className={KARTU_PILIH}>
                <Bulat
                  name="paket_id"
                  value={p.id}
                  checked={p.id === idPaket}
                  onChange={() => setIdPaket(p.id)}
                />
                <span>
                  <span className="block font-bold">{p.nama}</span>
                  <span className="block text-xl font-extrabold tracking-[-0.03em]">
                    {rupiah(p.harga)}
                  </span>
                  <span className="mt-1 block text-sm text-redup">
                    {p.ringkas}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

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
                  Langsung bisa diisi setelah ini.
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
                    ? "Admin menghubungimu lewat WhatsApp untuk minta datanya."
                    : `Belum termasuk di paket ${terpilih.nama}.`}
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
      </FormAksi>
    </PilihTemplate>
  );
}
