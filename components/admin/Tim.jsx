"use client";

import { useState } from "react";
import { Kepala, Kosong } from "./Bagian";
import { Centang, FormAksi, Jendela, Kolom } from "./Formulir";
import FotoProfil from "./FotoProfil";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
import { aturTim, sandiAdmin, tambahAdmin } from "./aksi";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";

const IZIN = [
  ["Mengerjakan pesanan dan mencatat pembayaran", "Ya", "Ya"],
  ["Membuat, menyetujui, dan mematikan undangan", "Ya", "Ya"],
  ["Mengatur tema dan musik", "Ya", "Ya"],
  ["Menerima notifikasi pesanan dan pembayaran", "Ya", "Ya"],
  ["Melihat halaman keuangan", "Ya", "Tidak"],
  ["Mencadangkan dan memulihkan data", "Ya", "Tidak"],
  ["Mengubah paket, harga, promo, dan pengaturan", "Ya", "Tidak"],
  ["Menghapus pesanan yang belum lunas", "Ya", "Tidak"],
];

// Tanpa huruf dan angka yang mirip, supaya mudah dibacakan ke orangnya
const HURUF = "abcdefghjkmnpqrstuvwxyzACDEFGHJKLMNPQRTUVWXYZ234679";
const sandiAcak = () =>
  Array.from(
    crypto.getRandomValues(new Uint32Array(12)),
    (n) => HURUF[n % HURUF.length],
  ).join("");

function KolomSandi({ wajib = true }) {
  const [sandi, setSandi] = useState("");
  return (
    <div>
      <Kolom
        label="Kata sandi"
        ket="Minimal 8 karakter. Catat dulu, karena tidak bisa dilihat lagi setelah disimpan."
      >
        <input
          name="sandi"
          type="text"
          required={wajib}
          minLength={8}
          maxLength={72}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={sandi}
          onChange={(e) => setSandi(e.target.value)}
          className={KOLOM}
        />
      </Kolom>
      <button
        type="button"
        onClick={() => setSandi(sandiAcak())}
        className={gayaTombol("teks")}
      >
        Buatkan yang acak
      </button>
    </div>
  );
}

function FormTambah({ onTutup }) {
  const [sudahAda, setSudahAda] = useState(false);
  return (
    <Jendela judul="Tambah admin" onTutup={onTutup}>
      <FormAksi
        aksi={async (lama, isi) => {
          const hasil = await tambahAdmin(lama, isi);
          setSudahAda(Boolean(hasil?.sudahAda));
          return hasil;
        }}
        tombol={sudahAda ? "Jadikan admin" : "Buat akun admin"}
        onBerhasil={onTutup}
      >
        <div className="grid gap-4">
          <Kolom label="Nama">
            <input
              name="nama"
              required={!sudahAda}
              maxLength={60}
              autoComplete="off"
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Email">
            <input
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="off"
              onChange={() => setSudahAda(false)}
              className={KOLOM}
            />
          </Kolom>
          {sudahAda ? (
            <Centang
              nama="angkat"
              label="Jadikan pemilik akun ini admin. Kata sandinya tetap yang lama."
              required
            />
          ) : (
            <KolomSandi />
          )}
        </div>
      </FormAksi>
    </Jendela>
  );
}

function FormSandi({ admin, onTutup }) {
  return (
    <Jendela
      judul={`Kata sandi baru untuk ${admin.nama || admin.email}`}
      onTutup={onTutup}
    >
      <FormAksi
        aksi={sandiAdmin}
        tombol="Ganti kata sandi"
        onBerhasil={onTutup}
      >
        <input type="hidden" name="id" value={admin.id} />
        <KolomSandi />
      </FormAksi>
    </Jendela>
  );
}

export default function Tim({ tim }) {
  const [tambah, setTambah] = useState(false);
  const [ubah, setUbah] = useState(null);
  return (
    <>
      <Kepala
        judul="Tim admin"
        aksi={<TombolTambah apa="admin" onClick={() => setTambah(true)} />}
      >
        Admin tambahan membantu mengerjakan pesanan, tapi tidak bisa membuka
        keuangan atau mengubah harga.
      </Kepala>
      <ul className={`mb-10 ${DAFTAR}`}>
        {tim.map((t, i) => {
          const aktif = t.status === "active";
          const nama = t.nama || t.email.split("@")[0];
          return (
            <li
              key={t.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-garis py-3.5"
            >
              <FotoProfil pengguna={t} className="size-12 text-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{nama}</p>
                <p className="truncate text-sm text-redup">{t.email}</p>
                <p className="text-sm font-semibold">
                  {t.utama ? "Admin utama" : `Admin ke-${i + 1}`}
                  {!aktif && (
                    <span className="font-normal text-ceri">, nonaktif</span>
                  )}
                </p>
              </div>
              {!t.utama && (
                <TombolIkon
                  nama={nama}
                  id={t.id}
                  aktif={aktif}
                  aksi={aturTim}
                  onUbah={() => setUbah(t)}
                  labelUbah="Ganti kata sandi"
                  yakinHapus={`Cabut akses admin ${nama}? Akunnya tetap ada sebagai pengguna biasa.`}
                  className="-mr-2.5 max-sm:w-full max-sm:justify-end"
                />
              )}
            </li>
          );
        })}
      </ul>
      {tim.length === 1 && (
        <div className="-mt-6 mb-10">
          <Kosong>Belum ada admin tambahan.</Kosong>
        </div>
      )}
      <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
        Siapa boleh apa
      </h2>
      <div className="border-t border-garis max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white max-lg:px-4">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-garis text-sm text-redup">
              <th scope="col" className="py-3 pr-3 font-semibold">
                Pekerjaan
              </th>
              <th scope="col" className="w-20 py-3 pr-3 font-semibold md:w-44">
                Admin utama
              </th>
              <th scope="col" className="w-20 py-3 font-semibold md:w-44">
                Admin lain
              </th>
            </tr>
          </thead>
          <tbody>
            {IZIN.map(([kerja, a, b]) => (
              <tr key={kerja} className="border-b border-garis">
                <th scope="row" className="py-3 pr-3 font-semibold">
                  {kerja}
                </th>
                <td className="py-3 pr-3">{a}</td>
                <td className={`py-3 ${b === "Tidak" ? "text-redup" : ""}`}>
                  {b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tambah && <FormTambah onTutup={() => setTambah(false)} />}
      {ubah && <FormSandi admin={ubah} onTutup={() => setUbah(null)} />}
    </>
  );
}
