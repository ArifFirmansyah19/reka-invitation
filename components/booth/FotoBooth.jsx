"use client";

import {
  Camera,
  Download,
  HardDriveUpload,
  RotateCcw,
  SwitchCamera,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import Stiker from "@/components/landing/Stiker";
import { FOKUS } from "@/components/landing/gaya";
import { rapikanNama } from "@/lib/drive";
import { buatStrip, jepretVideo, muatGambar } from "@/lib/strip";
import { uraiTanggal } from "@/lib/tanggal";

const JUMLAH = 3;
const KARTU =
  "rounded-2xl bg-white p-4 lg:rounded lg:border lg:border-garis lg:p-5";
const tidur = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

const GALAT_KAMERA = {
  NotAllowedError:
    "Kameranya belum diizinkan. Buka pengaturan browser, izinkan kamera untuk web ini, lalu coba lagi.",
  NotFoundError: "Tidak ada kamera di perangkat ini. Coba buka dari HP.",
  NotReadableError:
    "Kameranya sedang dipakai aplikasi lain. Tutup dulu aplikasi itu.",
};

// Kamera menyala selama komponen ini tampil, lalu dimatikan
function useKamera(videoRef, depan, menyala) {
  const [keadaan, setKeadaan] = useState({ siap: false, galat: "" });
  useEffect(() => {
    if (!menyala) return;
    let batal = false;
    let aliran;
    (async () => {
      try {
        aliran = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: depan ? "user" : "environment",
            width: { ideal: 1920 },
            height: { ideal: 1440 },
          },
        });
        if (batal) return aliran.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = aliran;
        await videoRef.current.play();
        if (!batal) setKeadaan({ siap: true, galat: "" });
      } catch (e) {
        if (!batal)
          setKeadaan({
            siap: false,
            galat:
              GALAT_KAMERA[e.name] ??
              "Kameranya belum bisa dibuka. Coba lagi, atau pakai browser lain.",
          });
      }
    })();
    return () => {
      batal = true;
      aliran?.getTracks().forEach((t) => t.stop());
      setKeadaan({ siap: false, galat: "" });
    };
  }, [videoRef, depan, menyala]);
  return keadaan;
}

// Nama foto, kamera, hasil strip, lalu simpan atau unduh. Dipakai admin saat
// mencoba dan tamu di acaranya. onSimpan(nama, foto) mengembalikan kabar berhasil
// atau melempar Error. halangan berisi alasan kenapa belum boleh jepret.
export default function FotoBooth({
  desain,
  judul,
  tanggal,
  namaAwal = "",
  halangan = "",
  onSimpan,
  onSibuk,
}) {
  const videoRef = useRef(null);
  const stikerRef = useRef(null);
  const namaRef = useRef(null);
  const [nama, setNama] = useState(namaAwal);
  const [depan, setDepan] = useState(true);
  const [mundur, setMundur] = useState(0);
  const [foto, setFoto] = useState([]);
  const [strip, setStrip] = useState(null);
  // Bertambah tiap kali diminta menyusun lagi tanpa menjepret ulang
  const [susun, setSusun] = useState(0);
  const [gagalSusun, setGagalSusun] = useState(false);
  const [proses, setProses] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);
  const [kabar, setKabar] = useState(null);

  const lengkap = foto.length === JUMLAH;
  const memotret = mundur > 0 || (foto.length > 0 && !lengkap);
  const kamera = useKamera(videoRef, depan, !lengkap);
  const namaFoto = rapikanNama(nama);
  const siapJepret = Boolean(namaFoto) && !halangan && kamera.siap;

  // Strip digambar ulang kalau template diganti setelah dijepret
  useEffect(() => {
    if (!lengkap) return;
    let batal = false;
    let url;
    (async () => {
      try {
        const svg = stikerRef.current.querySelector("svg");
        const huruf = (q) =>
          getComputedStyle(stikerRef.current.querySelector(q)).fontFamily;
        const gambar = svg
          ? await muatGambar(
              `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`,
            )
          : null;
        const blob = await buatStrip({
          bingkai: desain,
          foto,
          judul: judul || "RekaBooth",
          tanggal: tanggal && uraiTanggal(tanggal).pendek,
          huruf: { nama: huruf("[data-judul]"), isi: huruf("[data-isi]") },
          stiker: gambar,
        });
        if (batal) return;
        url = URL.createObjectURL(blob);
        setStrip({ blob, url });
      } catch (galat) {
        if (batal) return;
        console.error(galat);
        setGagalSusun(true);
        setKabar({
          galat: "Fotonya belum tersusun. Cek internet, lalu coba lagi.",
        });
      }
    })();
    return () => {
      batal = true;
      if (url) URL.revokeObjectURL(url);
      setStrip(null);
      setGagalSusun(false);
    };
  }, [lengkap, foto, desain, judul, tanggal, susun]);

  const jepret = async () => {
    setKabar(null);
    if (!namaFoto) {
      setKabar({ galat: "Isi nama foto dulu, baru bisa jepret." });
      namaRef.current.focus();
      return;
    }
    if (halangan) return setKabar({ galat: halangan });
    onSibuk?.(true);
    const hasil = [];
    for (let i = 0; i < JUMLAH; i++) {
      for (let n = 3; n > 0; n--) {
        setMundur(n);
        await tidur(900);
      }
      setMundur(0);
      // Halamannya bisa saja sudah ditutup di tengah hitungan
      if (!videoRef.current?.videoWidth) {
        setFoto([]);
        break;
      }
      hasil.push(jepretVideo(videoRef.current, depan));
      setFoto([...hasil]);
      await tidur(500);
    }
    onSibuk?.(false);
  };

  const ulangi = () => {
    setFoto([]);
    setKabar(null);
    setTersimpan(false);
    if (tersimpan) setNama("");
  };

  const simpan = async () => {
    setProses(true);
    onSibuk?.(true);
    setKabar(null);
    try {
      setKabar({ pesan: await onSimpan(namaFoto, strip.blob) });
      setTersimpan(true);
    } catch (galat) {
      setKabar({ galat: galat.message });
    }
    setProses(false);
    onSibuk?.(false);
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Bahan untuk menggambar strip: stiker dan nama font yang dipakai */}
      <div ref={stikerRef} aria-hidden="true" className="fixed -left-[999px]">
        <Stiker jenis={desain.desain} className="size-16" />
        <span data-judul style={{ fontFamily: desain.font }}>
          a
        </span>
        <span data-isi>a</span>
      </div>

      <section className={KARTU}>
        <Kolom
          label="Nama foto"
          ket="Wajib diisi sebelum jepret. Nama ini jadi nama filenya."
        >
          <input
            ref={namaRef}
            value={nama}
            maxLength={60}
            disabled={memotret || proses || tersimpan}
            onChange={(e) => {
              setNama(e.target.value);
              setKabar(null);
            }}
            placeholder="Misalnya Keluarga Om Hani"
            autoComplete="off"
            className={KOLOM}
          />
        </Kolom>
      </section>
      <section
        className="overflow-hidden rounded-3xl p-4 transition-colors lg:rounded-lg lg:p-6"
        style={{ background: desain.latar }}
      >
        {lengkap ? (
          strip ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={strip.url}
              alt={`Hasil foto ${namaFoto}`}
              className="mx-auto max-h-[72dvh] w-auto"
            />
          ) : (
            <p
              role="status"
              className="grid min-h-80 place-items-center font-semibold"
            >
              {gagalSusun ? "Foto belum tersusun" : "Menyusun foto"}
            </p>
          )
        ) : (
          <>
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-tinta">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`size-full object-cover ${depan ? "-scale-x-100" : ""}`}
              />
              {kamera.galat && (
                <p
                  role="alert"
                  className="absolute inset-0 grid place-items-center bg-tinta p-6 text-center font-semibold text-white"
                >
                  {kamera.galat}
                </p>
              )}
              {mundur > 0 && (
                <p
                  aria-live="assertive"
                  className="absolute inset-0 grid place-items-center text-[120px] font-extrabold text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.6)]"
                >
                  {mundur}
                </p>
              )}
              <button
                type="button"
                disabled={memotret}
                onClick={() => setDepan(!depan)}
                aria-label="Ganti kamera depan atau belakang"
                title="Ganti kamera"
                className={`absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-tinta/60 text-white disabled:hidden ${FOKUS}`}
              >
                <SwitchCamera aria-hidden="true" size={21} />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
              <p role="status" className="font-semibold text-tinta">
                {memotret
                  ? `Foto ${Math.min(foto.length + 1, JUMLAH)} dari ${JUMLAH}`
                  : `${JUMLAH} foto sekali jepret`}
              </p>
              <button
                type="button"
                disabled={memotret || !kamera.siap}
                onClick={jepret}
                className={`gap-2 ${siapJepret ? "" : "opacity-60"} ${gayaTombol("utama")}`}
              >
                <Camera aria-hidden="true" size={20} />
                Jepret
              </button>
            </div>
          </>
        )}
      </section>
      {kabar && (
        <p
          role={kabar.galat ? "alert" : "status"}
          className={`rounded-2xl bg-white px-4 py-3 font-semibold lg:rounded ${kabar.galat ? "text-ceri" : "text-[#1F5B34]"}`}
        >
          {kabar.galat ?? kabar.pesan}
        </p>
      )}
      {lengkap && (
        <div className="flex flex-wrap gap-3">
          {gagalSusun && (
            <button
              type="button"
              onClick={() => {
                setKabar(null);
                setSusun((n) => n + 1);
              }}
              className={`max-sm:w-full ${gayaTombol("utama")}`}
            >
              Coba susun lagi
            </button>
          )}
          {onSimpan && !tersimpan && !gagalSusun && (
            <button
              type="button"
              disabled={!strip || !namaFoto || proses}
              onClick={simpan}
              className={`gap-2 max-sm:w-full ${gayaTombol("utama")}`}
            >
              <HardDriveUpload aria-hidden="true" size={20} />
              {proses ? "Menyimpan" : "Simpan"}
            </button>
          )}
          {strip && (
            <a
              href={strip.url}
              download={`${namaFoto || "RekaBooth"}.jpg`}
              className={`gap-2 ${gayaTombol("garis")}`}
            >
              <Download aria-hidden="true" size={19} />
              Unduh
            </a>
          )}
          <button
            type="button"
            disabled={proses}
            onClick={ulangi}
            className={`gap-2 ${gayaTombol("garis")}`}
          >
            <RotateCcw aria-hidden="true" size={19} />
            {tersimpan ? "Foto lagi" : "Ulangi"}
          </button>
        </div>
      )}
    </div>
  );
}
