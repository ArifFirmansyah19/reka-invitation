"use client";

import { Check, Send } from "lucide-react";
import { useState } from "react";
import IkonWa from "@/components/IkonWa";
import {
  linkSerah,
  serahkanUndangan,
  terbitkanUndangan,
} from "@/components/formulir/aksi";
import { FOKUS } from "@/components/landing/gaya";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { FormAksi, Kolom, TombolAksi } from "./Formulir";
import SalinTeks from "./SalinTeks";
import { KOLOM, TOMBOL_WA } from "./gaya";

const KARTU =
  "rounded-2xl bg-white p-5 lg:rounded-lg lg:border lg:border-garis";
const JUDUL = "text-xl font-bold tracking-[-0.02em]";

// Undangan yang dibuatkan admin tidak lewat checkout. Nominalnya dicatat di
// sini, lalu langsung tayang. kurang: isi wajib yang belum ada.
export function Publikasikan({ u, kurang, tambahan }) {
  const { pesanan } = u;
  const lunas = Boolean(pesanan.lunas_pada);
  const [dibayar, setDibayar] = useState(false);
  return (
    <section className={KARTU}>
      <h2 className={JUDUL}>Publikasikan</h2>
      {kurang.length > 0 ? (
        <p className="mt-1.5 rounded-xl bg-kuning-muda p-3.5 text-kuning-tua">
          <strong>Isinya belum lengkap.</strong> Lewat Edit undangan, isi dulu{" "}
          {kurang.join(", ")}.
        </p>
      ) : (
        <p className="mt-1 text-redup">
          {lunas
            ? `Sudah lunas ${rupiah(pesanan.harga)}. Tinggal ditayangkan.`
            : "Tulis nominalnya, centang kalau uangnya sudah kamu terima."}
        </p>
      )}
      <FormAksi
        aksi={terbitkanUndangan}
        tombol="Publikasikan sekarang"
        proses="Menayangkan"
        terkunci={kurang.length > 0 || (!lunas && !dibayar)}
        className="mt-4"
      >
        <input type="hidden" name="id" value={u.id} />
        {lunas ? (
          <input type="hidden" name="lunas" value="ya" />
        ) : (
          <div className="grid gap-4">
            <Kolom
              label="Nominal yang dibayar"
              ket={`Masuk ke Keuangan. Harga ${pesanan.paket_nama} ${rupiah(pesanan.harga_normal)}.${tambahan ? ` Tambahan ${rupiah(tambahan)} dihitung sendiri.` : ""}`}
            >
              <input
                name="nominal"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                required
                defaultValue={pesanan.harga}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Dibayar lewat">
              <input
                name="metode"
                maxLength={60}
                placeholder="Contoh: transfer Mandiri"
                className={KOLOM}
              />
            </Kolom>
            <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-garis px-4 py-2 font-semibold has-checked:border-hijau has-checked:bg-hijau-muda has-focus-visible:outline-3 has-focus-visible:outline-ceri">
              <input
                type="checkbox"
                name="dibayar"
                value="ya"
                checked={dibayar}
                onChange={(e) => setDibayar(e.target.checked)}
                className="size-6 shrink-0 accent-hijau"
              />
              Sudah dibayar
            </label>
          </div>
        )}
      </FormAksi>
    </section>
  );
}

// Sesudah tayang: linknya dikirim, lalu undangannya bisa dipindahkan ke akun
// pelanggan seperti menyerahkan proyek.
export function KirimKePelanggan({ u, alamat }) {
  const { pesanan } = u;
  const pasangan = `${u.wanita} & ${u.pria}`;
  const [serah, setSerah] = useState("");
  const wa = (isi) => tautanWhatsApp(pesanan.whatsapp, isi);
  const pesanJadi = `Halo ${pesanan.nama}, undangan ${pasangan} sudah aktif:\n${alamat}`;
  const pesanSerah = `Halo ${pesanan.nama}, simpan undangan ${pasangan} ke akun Reka kamu lewat link ini. Belum punya akun? Daftar dulu, gratis.\n${serah}`;
  const Tombol = ({ isi, children }) =>
    wa(isi) ? (
      <a
        href={wa(isi)}
        target="_blank"
        rel="noopener noreferrer"
        className={TOMBOL_WA}
      >
        <IkonWa className="size-5.5 shrink-0" />
        {children}
      </a>
    ) : null;
  return (
    <section className={KARTU}>
      <h2 className={JUDUL}>Kirim ke pelanggan</h2>
      <p className="mt-2 mb-3 rounded-xl bg-hijau-muda px-3.5 py-3 font-semibold break-all text-hijau-tua">
        {alamat.replace(/^https?:\/\//, "")}
      </p>
      <div className="grid gap-2.5">
        <Tombol isi={pesanJadi}>Kirim linknya lewat WA</Tombol>
        <SalinTeks nilai={alamat}>Salin link</SalinTeks>
      </div>

      <div className="mt-5 border-t border-garis pt-5">
        <h3 className="font-bold">Pindahkan ke akunnya</h3>
        {pesanan.pengguna_id ? (
          <p className="mt-1.5 flex items-center gap-2.5 font-semibold text-hijau-tua">
            <Check aria-hidden="true" size={20} strokeWidth={3} />
            Sudah ada di akun pelanggan
          </p>
        ) : (
          <>
            <p className="mt-0.5 text-redup">
              Undangannya muncul di Undangan aktif miliknya, lengkap dengan
              daftar tamu.
            </p>
            <FormAksi
              aksi={serahkanUndangan}
              tombol="Pindahkan"
              proses="Memindahkan"
              className="mt-3.5"
            >
              <input type="hidden" name="id" value={u.id} />
              <Kolom label="Email akun Reka">
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  defaultValue={pesanan.email}
                  className={KOLOM}
                />
              </Kolom>
            </FormAksi>
            <details className="mt-4">
              <summary
                className={`flex min-h-11 cursor-pointer items-center font-semibold text-ceri ${FOKUS}`}
              >
                Dia belum punya akun?
              </summary>
              <p className="mt-1 mb-3 text-redup">
                Kirim link serah terima. Setelah dia masuk atau daftar,
                undangannya langsung tersimpan di akunnya. Link ini hanya bisa
                dipakai sekali.
              </p>
              {serah ? (
                <div className="grid gap-2.5">
                  <Tombol isi={pesanSerah}>Kirim lewat WA</Tombol>
                  <SalinTeks nilai={serah}>Salin link serah terima</SalinTeks>
                </div>
              ) : (
                <TombolAksi
                  aksi={async (lama, isi) => {
                    const hasil = await linkSerah(lama, isi);
                    if (hasil.alamat) setSerah(hasil.alamat);
                    return hasil;
                  }}
                  data={{ id: u.id }}
                >
                  <Send aria-hidden="true" size={18} />
                  Buat link serah terima
                </TombolAksi>
              )}
            </details>
          </>
        )}
      </div>
    </section>
  );
}
