"use client";

import { Eye, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import HargaTema from "@/components/HargaTema";
import EditorUndangan from "@/components/admin/EditorUndangan";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM } from "@/components/admin/gaya";
import { Pengunggah } from "@/components/admin/unggah";
import PilihTema from "@/components/landing/PilihTema";
import UnggahFoto from "@/components/landing/UnggahFoto";
import {
  TAUTAN,
  TOMBOL_KECIL,
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TOMBOL_GARIS,
  TOMBOL_UTAMA,
  WADAH,
} from "@/components/landing/gaya";
import { sapaNama } from "@/components/landing/sapaan";
import { AWAL_COBA, susunCoba } from "@/lib/coba";
import {
  adaIsinya,
  ambilDraf,
  bukaCoba,
  hapusDraf,
  saring,
  simpanCoba,
} from "@/lib/draf";
import { siapkanFoto } from "@/lib/foto";
import { PESAN } from "./Layar";
import Ringkas from "@/components/landing/Ringkas";

const CARA = [
  {
    id: "singkat",
    nama: "Edit singkat",
    hp: "Nama, tanggal, foto.",
    ket: "Nama, tanggal, dan foto. Sisanya pakai contoh.",
  },
  {
    id: "lengkap",
    nama: "Edit lengkap",
    hp: "Semua isinya.",
    ket: "Semua isinya bisa diubah, sama seperti setelah memesan.",
  },
];

// Foto cukup di memori browser, tidak ada yang dikirim
async function fotoLokal(_, file) {
  const { url } = await siapkanFoto(file);
  return { berkas: url, tampil: url };
}

function EditSingkat({ baris, onUbah }) {
  const { foto } = baris.isi;
  const daftar = foto.utama ? [foto.utama, ...foto.galeri] : [];
  const ubahFoto = (baru, y) => {
    const [utama, ...galeri] = baru.map((f) => ({ url: f.url, y }));
    onUbah({
      isi: { ...baris.isi, foto: { ...foto, utama: utama ?? null, galeri } },
    });
  };
  const y = foto.utama?.y ?? 40;
  return (
    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
      <Kolom label="Mempelai wanita">
        <input
          maxLength={20}
          autoComplete="off"
          value={baris.wanita}
          onChange={(e) => onUbah({ wanita: e.target.value })}
          className={KOLOM}
        />
      </Kolom>
      <Kolom label="Mempelai pria">
        <input
          maxLength={20}
          autoComplete="off"
          value={baris.pria}
          onChange={(e) => onUbah({ pria: e.target.value })}
          className={KOLOM}
        />
      </Kolom>
      <Kolom label="Tanggal acara" className="sm:col-span-2">
        <input
          type="date"
          value={baris.tanggal_acara}
          onChange={(e) => onUbah({ tanggal_acara: e.target.value })}
          className={KOLOM}
        />
      </Kolom>
      <UnggahFoto
        foto={daftar}
        geser={y}
        onFoto={(baru) => ubahFoto(baru, y)}
        onGeser={(nilai) => ubahFoto(daftar, nilai)}
      />
    </div>
  );
}

export default function Coba({
  tema: daftar,
  paket,
  lagu,
  awalTema,
  awalCara,
}) {
  const [idTema, setIdTema] = useState(awalTema);
  const [cara, setCara] = useState(awalCara);
  const [baris, setBaris] = useState(AWAL_COBA);
  const [tamu, setTamu] = useState("Om Hendra");
  const [nilaiLagu, setNilaiLagu] = useState("");
  // Di HP hasilnya dibuka satu layar penuh
  const [lihat, setLihat] = useState(false);
  const [putaran, setPutaran] = useState(0);
  const [siap, setSiap] = useState(0);
  // Naik setiap isiannya diganti dari luar formulir, supaya formulirnya ikut
  const [versi, setVersi] = useState(0);
  const [termuat, setTermuat] = useState(false);
  const bingkai = useRef(null);

  const tema = daftar.find((t) => t.id === idTema);
  const kelas = paket.find((k) => k.id === tema.tarif.kelas.id);
  const batasFoto = kelas?.batas_foto ?? 10;
  const ubah = useCallback(
    (baru) => setBaris((lama) => ({ ...lama, ...baru })),
    [],
  );
  const bahan = useMemo(() => {
    const hasil = susunCoba(baris, tema, batasFoto);
    return nilaiLagu ? { ...hasil, tema: { ...hasil.tema, nilaiLagu } } : hasil;
  }, [baris, tema, batasFoto, nilaiLagu]);

  useEffect(() => {
    const terima = (e) => {
      if (
        e.origin === window.location.origin &&
        e.source === bingkai.current?.contentWindow &&
        e.data?.jenis === PESAN
      )
        setSiap((n) => n + 1);
    };
    window.addEventListener("message", terima);
    return () => window.removeEventListener("message", terima);
  }, []);

  useEffect(() => {
    bingkai.current?.contentWindow?.postMessage(
      {
        jenis: PESAN,
        putaran,
        tamu: tamu.trim() || "Tamu undangan",
        ...bahan,
      },
      window.location.origin,
    );
  }, [bahan, tamu, putaran, siap]);

  // Lanjutkan draf yang tersimpan di perangkat ini
  useEffect(() => {
    let batal = false;
    ambilDraf().then((d) => {
      if (batal) return;
      if (d) {
        setBaris(bukaCoba(d));
        setVersi((n) => n + 1);
        const l = lagu.find((x) => x.id === d.idLagu);
        if (l) setNilaiLagu(l.nilai);
      }
      setTermuat(true);
    });
    return () => {
      batal = true;
    };
  }, [lagu]);

  const simpan = useCallback(
    () =>
      simpanCoba({
        baris,
        idTema,
        idLagu: lagu.find((l) => l.nilai === nilaiLagu)?.id,
      }),
    [baris, idTema, lagu, nilaiLagu],
  );
  const berisi = termuat && adaIsinya(saring(baris));
  useEffect(() => {
    if (!berisi) return;
    const jam = setTimeout(simpan, 500);
    return () => clearTimeout(jam);
  }, [berisi, simpan]);
  const ulangi = async () => {
    await hapusDraf();
    setBaris(AWAL_COBA);
    setNilaiLagu("");
    setVersi((n) => n + 1);
  };

  // Halaman di belakang tidak ikut bergulir selama hasilnya dibuka di HP
  useEffect(() => {
    if (!lihat) return;
    const lama = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = lama;
    };
  }, [lihat]);

  const pilihTema = (id) => {
    setIdTema(id);
    window.history.replaceState(null, "", `/coba?tema=${id}`);
  };
  const tutup = () => {
    setLihat(false);
    // Musiknya ikut berhenti karena undangan kembali ke sampul
    setPutaran((n) => n + 1);
  };
  const pakai = `/register?lanjut=${encodeURIComponent(`/user/buat?tema=${tema.id}`)}`;

  return (
    <Pengunggah.Provider value={fotoLokal}>
      <main className={`${WADAH} pt-9 pb-32 leading-[1.55] lg:pt-14 lg:pb-24`}>
        <h1 className={JUDUL}>
          {sapaNama(baris, AWAL_COBA, "Siapa nih yang mau menikah?")}
        </h1>
        <p className="mt-4 max-w-[60ch] text-lg text-pretty text-redup">
          <Ringkas hp="Tidak perlu daftar. Isianmu ikut kalau jadi pesan.">
            Isi namanya, lalu lihat undangannya jadi. Tidak perlu daftar.
            Isianmu disimpan di perangkat ini saja, dan ikut terbawa kalau kamu
            jadi pesan.
          </Ringkas>
        </p>
        <PilihTema
          daftar={daftar}
          dipilih={tema.id}
          pasangan={{
            wanita: bahan.data.wanita.panggilan,
            pria: bahan.data.pria.panggilan,
            tanggal: bahan.data.tanggal,
          }}
          onPilih={pilihTema}
        />

        <div className="mt-8 grid grid-cols-1 items-start gap-x-16 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-x-28">
          <div>
            <fieldset>
              <legend className="mb-2 font-semibold">
                Mau mencoba sejauh apa?
              </legend>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {CARA.map((c) => (
                  <label
                    key={c.id}
                    className="cursor-pointer rounded max-lg:rounded-xl border-[1.5px] border-garis p-3.5 transition-colors hover:border-tinta has-checked:border-tinta has-checked:bg-tinta has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ceri sm:p-4.5"
                  >
                    <input
                      type="radio"
                      name="cara-coba"
                      value={c.id}
                      checked={cara === c.id}
                      onChange={() => setCara(c.id)}
                      className="sr-only"
                    />
                    <span className="block text-lg font-bold">{c.nama}</span>
                    <span className="mt-0.5 block text-sm leading-snug">
                      <Ringkas hp={c.hp}>{c.ket}</Ringkas>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-8 mb-5 grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <Kolom label="Nama tamu">
                <input
                  maxLength={40}
                  autoComplete="off"
                  value={tamu}
                  onChange={(e) => setTamu(e.target.value)}
                  className={KOLOM}
                />
              </Kolom>
              <Kolom label="Lagu">
                <select
                  value={nilaiLagu}
                  onChange={(e) => setNilaiLagu(e.target.value)}
                  className={KOLOM}
                >
                  <option value="">Lagu bawaan tema</option>
                  {lagu.map((l) => (
                    <option key={l.id} value={l.nilai}>
                      {l.judul}
                    </option>
                  ))}
                </select>
              </Kolom>
            </div>
            {cara === "singkat" ? (
              <EditSingkat baris={baris} onUbah={ubah} />
            ) : (
              <EditorUndangan
                key={versi}
                undangan={baris}
                batasFoto={batasFoto}
                alamatFoto=""
                onCoba={ubah}
              />
            )}
            {berisi && (
              <button
                type="button"
                onClick={ulangi}
                className={`mt-8 ${TAUTAN} ${FOKUS}`}
              >
                <RotateCcw aria-hidden="true" size={18} />
                Mulai dari awal
              </button>
            )}
          </div>

          <div
            className={`max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:flex-col max-lg:bg-tinta lg:sticky lg:top-20 ${lihat ? "" : "max-lg:invisible"}`}
          >
            <button
              type="button"
              onClick={tutup}
              className={`inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 font-bold text-white lg:hidden ${FOKUS_TERANG}`}
            >
              <X aria-hidden="true" size={20} />
              Tutup, lanjut mengisi
            </button>
            <iframe
              ref={bingkai}
              src="/coba/layar"
              title={`Hasil undanganmu dengan tema ${tema.nama}`}
              allow="autoplay; microphone"
              className="w-full max-lg:min-h-0 max-lg:flex-1 lg:h-[min(690px,calc(100dvh-12.5rem))] lg:rounded-[38px] lg:border-[9px] lg:border-[#0E0B0C]"
              style={{ backgroundColor: tema.gelap }}
            />
            <div className="mt-4 flex items-center justify-between gap-4 max-lg:hidden">
              <div>
                <p className="font-bold">{tema.nama}</p>
                <HargaTema tarif={tema.tarif} />
              </div>
              <Link
                href={pakai}
                onClick={() => berisi && simpan()}
                className={`${TOMBOL_KECIL} ${FOKUS}`}
              >
                Pakai tema ini
              </Link>
            </div>
          </div>
        </div>

        {/* HP: tombol selalu terjangkau di bawah layar */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-tinta/15 bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
          <button
            type="button"
            onClick={() => setLihat(true)}
            className={`${TOMBOL_UTAMA} flex-1 px-3! ${FOKUS}`}
          >
            <Eye aria-hidden="true" size={20} />
            Lihat hasil
          </button>
          <Link
            href={pakai}
            onClick={() => berisi && simpan()}
            className={`${TOMBOL_GARIS} flex-1 px-3! ${FOKUS}`}
          >
            Pakai tema ini
          </Link>
        </div>
      </main>
    </Pengunggah.Provider>
  );
}
