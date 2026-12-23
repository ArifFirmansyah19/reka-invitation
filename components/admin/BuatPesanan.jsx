"use client";

import { useState } from "react";
import { rupiah } from "@/lib/paket";
import { Centang, FormAksi, Kolom } from "./Formulir";
import PilihTemplate from "./PilihTemplate";
import { KOLOM } from "./gaya";
import { buatPesanan } from "./aksi";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";

export default function BuatPesanan({ tema }) {
  const [idTema, setIdTema] = useState("");
  const [wanita, setWanita] = useState("");
  const [pria, setPria] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [lunas, setLunas] = useState(false);
  const terpilih = tema.find((t) => t.id === idTema);
  return (
    <PilihTemplate
      tema={tema}
      idTema={idTema}
      onPilih={setIdTema}
      data={{ wanita, pria, tanggal }}
    >
      <FormAksi
        aksi={buatPesanan}
        tombol="Buat dan isi undangannya"
        className="max-w-3xl"
      >
        <input type="hidden" name="tema_id" value={idTema} />
        <section className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <h2 className={`${JUDUL} sm:col-span-2`}>Undangan</h2>
          <Kolom label="Panggilan mempelai wanita">
            <input
              name="wanita"
              required
              maxLength={20}
              value={wanita}
              onChange={(e) => setWanita(e.target.value)}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Panggilan mempelai pria">
            <input
              name="pria"
              required
              maxLength={20}
              value={pria}
              onChange={(e) => setPria(e.target.value)}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Tanggal acara">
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
        <section className="mt-9 grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <h2 className={`${JUDUL} sm:col-span-2`}>Pemesan</h2>
          <Kolom label="Nama" className="sm:col-span-2">
            <input name="nama" required maxLength={80} className={KOLOM} />
          </Kolom>
          <Kolom label="WhatsApp" ket="Boleh dikosongkan.">
            <input
              name="whatsapp"
              type="tel"
              placeholder="0812 3456 7890"
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Email" ket="Boleh dikosongkan.">
            <input
              name="email"
              type="email"
              maxLength={254}
              className={KOLOM}
            />
          </Kolom>
        </section>
        <section className="mt-9 grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <h2 className={`${JUDUL} sm:col-span-2`}>Harga dan pembayaran</h2>
          <Kolom
            label="Harga khusus"
            ket={
              terpilih &&
              `Kosongkan untuk memakai harga ${terpilih.tarif.kelas.nama}, ${rupiah(terpilih.tarif.harga)}.`
            }
            className="sm:col-span-2"
          >
            <input
              name="harga"
              type="number"
              min={0}
              step={1}
              className={KOLOM}
            />
          </Kolom>
          <div className="sm:col-span-2">
            <Centang
              nama="lunas"
              label="Sudah dibayar"
              checked={lunas}
              onChange={(e) => setLunas(e.target.checked)}
            />
          </div>
          {lunas && (
            <Kolom label="Dibayar lewat" className="sm:col-span-2">
              <input
                name="metode"
                maxLength={60}
                placeholder="Misalnya transfer BCA atau QRIS"
                className={KOLOM}
              />
            </Kolom>
          )}
          <Kolom label="Catatan" className="sm:col-span-2">
            <textarea
              name="catatan"
              rows={3}
              maxLength={2000}
              placeholder="Permintaan khusus dari pelanggan"
              className={KOLOM}
            />
          </Kolom>
        </section>
      </FormAksi>
    </PilihTemplate>
  );
}
