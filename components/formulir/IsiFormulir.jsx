"use client";

import { ImageUp, Pencil, UserRound } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import IkonWa from "@/components/IkonWa";
import EditorUndangan from "@/components/admin/EditorUndangan";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, TOMBOL_WA, gayaTombol } from "@/components/admin/gaya";
import { Pengunggah } from "@/components/admin/unggah";
import { Berhasil } from "@/components/coba/SimpanDraf";
import Kartu from "@/components/isian/Kartu";
import KolomEmail from "@/components/isian/KolomEmail";
import { CONTOH } from "@/lib/contoh";
import { siapkanFoto } from "@/lib/foto";
import PilihTambahan from "./PilihTambahan";
import { izinFotoFormulir, mulaiFormulir, simpanFormulir } from "./aksi";

const INGAT = "reka-formulir";

// Fotonya dikecilkan di HP, lalu dikirim langsung ke penyimpanan Reka
const pengunggah = (ambilKode) => async (_, file) => {
  const { url } = await siapkanFoto(file);
  const kecil = await fetch(url).then((res) => res.blob());
  const { kode, galat } = await ambilKode();
  if (galat) throw new Error(galat);
  const izin = await izinFotoFormulir({ kode, ukuran: kecil.size });
  if (izin.galat) throw new Error(izin.galat);
  const res = await fetch(izin.url, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: kecil,
  }).catch(() => null);
  if (!res?.ok)
    throw new Error("Foto belum terunggah. Cek internet, lalu coba lagi.");
  return { berkas: izin.berkas, tampil: url };
};

function Terkirim({ wa, onUbah }) {
  return (
    <section className="rounded-3xl bg-white p-6 text-center lg:rounded-lg lg:border lg:border-garis lg:p-10">
      <Berhasil />
      <h1 className="mt-2 text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance">
        Datamu sudah sampai ke admin
      </h1>
      <p className="mx-auto mt-2 max-w-[42ch] text-pretty text-redup">
        Admin menyusun undangannya, lalu mengabarimu lewat WhatsApp. Selama
        belum disusun, isinya masih bisa kamu ubah.
      </p>
      <div className="mx-auto mt-6 grid max-w-sm gap-2.5">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={TOMBOL_WA}
          >
            <IkonWa className="size-5.5 shrink-0" />
            Kabari admin di WhatsApp
          </a>
        )}
        <button type="button" onClick={onUbah} className={gayaTombol("garis")}>
          <Pencil aria-hidden="true" size={18} />
          Ubah isinya
        </button>
      </div>
    </section>
  );
}

// Kode formulirnya. Dari link umum belum ada, jadi dibuat saat pertama kali
// menyimpan atau mengunggah foto, lalu alamatnya ikut berganti.
function useKode(kode) {
  const janji = useRef(null);
  return useCallback(async () => {
    if (kode) return { kode };
    janji.current ??= mulaiFormulir();
    const hasil = await janji.current.catch(() => ({
      galat: "Belum tersambung. Cek internet, lalu coba lagi.",
    }));
    if (!hasil.kode) {
      janji.current = null;
      return hasil;
    }
    const alamat = `/isi/${hasil.kode}`;
    if (window.location.pathname !== alamat) {
      window.history.replaceState(null, "", alamat);
      try {
        localStorage.setItem(INGAT, hasil.kode);
      } catch {}
    }
    return hasil;
  }, [kode]);
}

// Yang pernah mengisi di perangkat ini dan membuka link umumnya lagi
function Lanjutkan() {
  const [kode, setKode] = useState(null);
  useEffect(() => {
    try {
      const lama = localStorage.getItem(INGAT);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (/^[0-9a-f]{32}$/.test(lama)) setKode(lama);
    } catch {}
  }, []);
  return kode ? (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ceri-muda p-4 lg:rounded-lg">
      <p className="font-semibold">Isianmu sebelumnya masih ada.</p>
      <Link href={`/isi/${kode}`} className={gayaTombol("utama")}>
        Lanjutkan
      </Link>
    </div>
  ) : null;
}

// Formulir untuk yang minta undangannya dibuatkan admin. Dibuka dari link,
// jadi pengisinya tidak perlu punya akun. Tanpa kode berarti dari link umum.
export default function IsiFormulir({
  kode,
  awal,
  undangan,
  tema,
  lagu,
  alamatFoto,
  bingkai,
  harga,
  wa: waAwal,
}) {
  const [kontak, setKontak] = useState({
    nama: awal.nama,
    whatsapp: awal.whatsapp && `+${awal.whatsapp}`,
    email: awal.email,
    permintaan: awal.permintaan,
  });
  const [tambahan, setTambahan] = useState(awal.tambahan ?? {});
  const [wa, setWa] = useState(waAwal);
  const [terkirim, setTerkirim] = useState(awal.status === "terkirim");
  // Nama di bingkainya mengikuti isian yang tersimpan, atau nama contoh
  const pasangan =
    undangan.wanita && undangan.pria
      ? {
          wanita: undangan.wanita,
          pria: undangan.pria,
          tanggal: undangan.tanggal_acara || CONTOH.tanggal,
        }
      : undefined;
  const ambilKode = useKode(kode);
  const unggah = useMemo(() => pengunggah(ambilKode), [ambilKode]);
  const kolom = (nama) => ({
    value: kontak[nama],
    onChange: (e) => setKontak({ ...kontak, [nama]: e.target.value }),
    className: KOLOM,
  });
  return (
    <>
      {terkirim && <Terkirim wa={wa} onUbah={() => setTerkirim(false)} />}
      {/* Tetap terpasang supaya isian yang baru diketik tidak hilang */}
      <div hidden={terkirim}>
        {!kode && <Lanjutkan />}
        <h1 className="text-[30px] leading-[1.1] font-bold tracking-[-0.035em] text-balance lg:text-4xl">
          Isi data undanganmu
        </h1>
        <p className="mt-2 mb-6 flex max-w-[56ch] items-start gap-2.5 text-pretty text-redup">
          <ImageUp aria-hidden="true" size={21} className="mt-0.5 shrink-0" />
          Siapkan nama, jam acara, alamat, dan foto. Belum selesai? Tekan Simpan
          dulu, lalu lanjutkan kapan saja dari HP ini.
        </p>
        <div className="mb-4 max-w-3xl lg:mb-5">
          <Kartu judul="Tentang kamu" Ikon={UserRound}>
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              <Kolom label="Nama kamu">
                <input
                  maxLength={80}
                  autoComplete="name"
                  placeholder="Contoh: Naya Prameswari"
                  {...kolom("nama")}
                />
              </Kolom>
              <Kolom label="Nomor WhatsApp">
                <input
                  type="tel"
                  maxLength={30}
                  autoComplete="tel"
                  placeholder="0812 3456 7890"
                  {...kolom("whatsapp")}
                />
              </Kolom>
              <KolomEmail
                value={kontak.email}
                onUbah={(email) => setKontak({ ...kontak, email })}
                ket="Untuk invoice. Boleh dikosongkan."
                autoComplete="email"
                placeholder="naya@email.com"
              />
              <Kolom label="Permintaan khusus" ket="Boleh dikosongkan.">
                <textarea
                  rows={2}
                  maxLength={1500}
                  placeholder="Contoh: fotonya dibuat hitam putih"
                  {...kolom("permintaan")}
                />
              </Kolom>
            </div>
          </Kartu>
        </div>
        <Pengunggah.Provider value={unggah}>
          <EditorUndangan
            undangan={undangan}
            tema={tema}
            lagu={lagu}
            alamatFoto={alamatFoto}
            untukAdmin
            tambahan={
              <PilihTambahan
                nilai={tambahan}
                onUbah={setTambahan}
                bingkai={bingkai}
                harga={harga}
                pasangan={pasangan}
              />
            }
            aksi={async (lama, isi) => {
              const hasil = await ambilKode();
              if (hasil.galat) return hasil;
              isi.set("kode", hasil.kode);
              Object.entries(kontak).forEach(([k, v]) => isi.set(k, v));
              isi.set("tambahan", JSON.stringify(tambahan));
              return simpanFormulir(lama, isi);
            }}
            onBerhasil={(hasil) => {
              if (hasil.pesan !== "Terkirim.") return;
              setWa(hasil.wa);
              setTerkirim(true);
              window.scrollTo(0, 0);
              // Langsung diarahkan ke WhatsApp admin, pesannya sudah berisi
              // datanya. Kalau kembali ke sini, tombolnya masih ada.
              if (hasil.wa) window.location.assign(hasil.wa);
            }}
          />
        </Pengunggah.Provider>
      </div>
    </>
  );
}
