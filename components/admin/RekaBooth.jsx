"use client";

import Link from "next/link";
import { useState } from "react";
import MiniStrip from "@/components/booth/MiniStrip";
import PilihKelompok from "@/components/booth/PilihKelompok";
import { FOKUS } from "@/components/landing/gaya";
import { BINGKAI, KELOMPOK } from "@/lib/bingkai";
import { HURUF } from "@/lib/tema";
import { Kepala, Kosong } from "./Bagian";
import { FormAksi, Jendela, Kolom, TombolAksi } from "./Formulir";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
import { aturBingkai, simpanBingkai } from "./aksi";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";
import { unggahFoto } from "./unggah";

function FormBingkai({ b, alamatFoto, onTutup }) {
  const bawaan = BINGKAI.some((x) => x.id === b.id);
  const [desain, setDesain] = useState(b.desain ?? "gambar");
  const [latar, setLatar] = useState(b.latar ?? "#FFC2CC");
  const [tinta, setTinta] = useState(b.tinta ?? "#1F1B1D");
  const [huruf, setHuruf] = useState(b.huruf ?? "sambung");
  const [gambar, setGambar] = useState({
    berkas: b.gambar ?? "",
    tampil: b.gambar ? alamatFoto + b.gambar : "",
  });
  const [proses, setProses] = useState(false);
  const [kabar, setKabar] = useState("");
  const dariGambar = desain === "gambar";
  const [, font, ukuran] = HURUF[huruf];
  const pratinjau = {
    ...(dariGambar
      ? {
          kertas: gambar.tampil
            ? `url("${gambar.tampil}") center / cover`
            : "#FFFFFF",
          sudut: "6px",
          font,
          ukuran: Math.min(ukuran, 44),
        }
      : BINGKAI.find((x) => x.id === desain)),
    desain,
    latar,
    tinta,
  };
  return (
    <Jendela
      judul={b.id ? `Ubah template ${b.nama}` : "Tambah template RekaBooth"}
      onTutup={onTutup}
    >
      <FormAksi
        aksi={simpanBingkai}
        tombol="Simpan template"
        terkunci={proses}
        onBerhasil={onTutup}
      >
        <input type="hidden" name="id" value={b.id ?? ""} />
        <input type="hidden" name="gambar" value={gambar.berkas} />
        <div className="grid gap-x-7 gap-y-6 sm:grid-cols-[190px_1fr]">
          <div className="mx-auto w-full max-w-[190px]">
            <MiniStrip bingkai={pratinjau} />
          </div>
          <div className="grid content-start gap-4">
            <Kolom label="Nama template">
              <input
                name="nama"
                required
                maxLength={40}
                defaultValue={b.nama}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Kelompok">
              <select
                name="kelompok"
                defaultValue={b.kelompok ?? "ceria"}
                className={KOLOM}
              >
                {Object.entries(KELOMPOK).map(([id, nama]) => (
                  <option key={id} value={id}>
                    {nama}
                  </option>
                ))}
              </select>
            </Kolom>
            <Kolom
              label="Bentuk bingkai"
              ket={
                bawaan
                  ? "Bentuk template bawaan tidak bisa ditukar."
                  : undefined
              }
            >
              <select
                name="desain"
                value={desain}
                disabled={bawaan}
                onChange={(e) => setDesain(e.target.value)}
                className={KOLOM}
              >
                <option value="gambar">Gambar buatan sendiri</option>
                <optgroup label="Ikuti template bawaan">
                  {BINGKAI.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.nama}
                    </option>
                  ))}
                </optgroup>
              </select>
            </Kolom>
            {dariGambar && (
              <>
                <div>
                  <label
                    className={`${gayaTombol("garis")} focus-within:outline-3`}
                  >
                    {proses
                      ? "Mengunggah"
                      : gambar.berkas
                        ? "Ganti gambar"
                        : "Unggah gambar"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={proses}
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files[0];
                        e.target.value = "";
                        if (!file) return;
                        setProses(true);
                        setKabar("");
                        try {
                          setGambar(await unggahFoto("undangan", file));
                        } catch (galat) {
                          setKabar(galat.message);
                        }
                        setProses(false);
                      }}
                    />
                  </label>
                  <p className="mt-1.5 text-sm text-redup">
                    Ukuran tegak 1000 x 2500 piksel. Tiga foto tamu menutupi
                    bagian tengahnya, jadi taruh hiasan di pinggir.
                  </p>
                  <p
                    role="alert"
                    className="mt-1 font-semibold text-ceri empty:hidden"
                  >
                    {kabar}
                  </p>
                </div>
                <Kolom label="Huruf nama">
                  <select
                    name="huruf"
                    value={huruf}
                    onChange={(e) => setHuruf(e.target.value)}
                    className={KOLOM}
                  >
                    {Object.entries(HURUF).map(([id, [nama]]) => (
                      <option key={id} value={id}>
                        {nama}
                      </option>
                    ))}
                  </select>
                </Kolom>
              </>
            )}
            <div className="grid grid-cols-2 gap-4">
              <Kolom label="Warna latar">
                <input
                  name="latar"
                  type="color"
                  value={latar}
                  onChange={(e) => setLatar(e.target.value)}
                  className={`${KOLOM} p-1`}
                />
              </Kolom>
              <Kolom label="Warna tulisan">
                <input
                  name="tinta"
                  type="color"
                  value={tinta}
                  onChange={(e) => setTinta(e.target.value)}
                  className={`${KOLOM} p-1`}
                />
              </Kolom>
            </div>
            <Kolom label="Urutan" ket="Angka kecil tampil lebih dulu.">
              <input
                name="urutan"
                type="number"
                min={0}
                max={9999}
                defaultValue={b.urutan ?? 100}
                className={KOLOM}
              />
            </Kolom>
          </div>
        </div>
      </FormAksi>
    </Jendela>
  );
}

export default function RekaBooth({ bingkai, alamatFoto }) {
  const [dibuka, setDibuka] = useState(null);
  const [kelompok, setKelompok] = useState("");
  const ada = bingkai.filter((b) => !b.dihapus_pada);
  const terhapus = bingkai.filter((b) => b.dihapus_pada);
  return (
    <>
      <Kepala
        judul="Template RekaBooth"
        aksi={<TombolTambah apa="template" onClick={() => setDibuka({})} />}
      >
        Bingkai yang bisa dipilih tamu. Yang aktif langsung tampil di halaman
        depan.
      </Kepala>
      {ada.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-3">
          <Link
            href="/admin/rekabooth/coba"
            className={`max-lg:w-full ${gayaTombol("garis")}`}
          >
            Coba pakai kamera
          </Link>
          <Link
            href="/demo/booth/qr"
            className={`max-lg:w-full ${gayaTombol("garis")}`}
          >
            Kode QR contoh
          </Link>
        </div>
      )}
      {ada.length === 0 && <Kosong>Belum ada template.</Kosong>}
      <PilihKelompok
        semua={ada}
        dipilih={kelompok}
        denganSemua
        onPilih={setKelompok}
        className="mb-6 max-lg:-mx-4 max-lg:px-4"
      />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-9 xl:grid-cols-5">
        {ada
          .filter((b) => !kelompok || b.kelompok === kelompok)
          .map((b) => (
            <li
              key={b.id}
              className="max-lg:rounded-2xl max-lg:bg-white max-lg:p-1.5"
            >
              <button
                type="button"
                onClick={() => setDibuka(b)}
                aria-label={`Ubah template ${b.nama}`}
                className={`block w-full cursor-pointer rounded-xl lg:rounded ${b.aktif ? "" : "opacity-45 grayscale"} ${FOKUS}`}
              >
                <MiniStrip bingkai={b.tampil} />
              </button>
              <h2 className="mt-2.5 px-1.5 font-bold lg:px-0 lg:text-lg">
                {b.nama}
                {!b.aktif && (
                  <span className="font-normal text-redup"> (nonaktif)</span>
                )}
              </h2>
              <TombolIkon
                nama={b.nama}
                id={b.id}
                aktif={b.aktif}
                aksi={aturBingkai}
                onUbah={() => setDibuka(b)}
                lihat={`/admin/rekabooth/coba?template=${b.id}`}
                labelLihat="Coba"
                yakinHapus={`Hapus template ${b.nama} dari daftar?`}
                className="justify-between lg:-ml-2.5 lg:justify-start"
              />
            </li>
          ))}
      </ul>
      {terhapus.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            Sudah dihapus
          </h2>
          <ul className={DAFTAR}>
            {terhapus.map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between gap-4 border-b border-garis py-2"
              >
                <span className="font-semibold">{b.nama}</span>
                <TombolAksi
                  aksi={aturBingkai}
                  data={{ id: b.id, tindakan: "pulihkan" }}
                  gaya="teks"
                >
                  Pulihkan
                </TombolAksi>
              </li>
            ))}
          </ul>
        </section>
      )}
      {dibuka && (
        <FormBingkai
          b={dibuka}
          alamatFoto={alamatFoto}
          onTutup={() => setDibuka(null)}
        />
      )}
    </>
  );
}
