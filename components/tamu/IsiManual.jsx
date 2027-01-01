"use client";

import { Plus, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { Jendela } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { rapikanNomor } from "@/lib/excel";
import DariKontak from "./DariKontak";
import { tambahTamu, ubahTamu } from "./aksi";

const kosong = () => ({ id: crypto.randomUUID(), nama: "", nomor: "" });

// 85162554117, 085162554117, dan 6285162554117 sama saja. Nomor luar negeri
// ditulis lengkap dengan tanda tambah di depannya.
const luar = (teks) =>
  teks.trimStart().startsWith("+") && !/^\s*\+\s*62/.test(teks);
const tanpaAwalan = (teks) =>
  luar(teks)
    ? teks
    : teks.replace(/[^\d\s-]/g, "").replace(/^[\s-]*(?:62|0)(?=[\s-]*8)/, "");
const lengkapkan = (teks) =>
  rapikanNomor(
    luar(teks) || !/\d/.test(teks)
      ? teks
      : `62${teks.replace(/\D/g, "").replace(/^0+/, "")}`,
  );

function Nomor({ nilai, onUbah, className = "", ...sisa }) {
  const asing = luar(nilai);
  return (
    <span className={`relative block ${className}`}>
      {!asing && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 grid w-13 place-items-center border-r border-garis font-semibold text-redup"
        >
          62
        </span>
      )}
      <input
        type="tel"
        inputMode="tel"
        autoComplete="off"
        value={nilai}
        placeholder="85162554117"
        onChange={(e) => onUbah(e.target.value)}
        onBlur={() => onUbah(tanpaAwalan(nilai))}
        className={`${KOLOM} ${asing ? "" : "pl-16!"}`}
        {...sisa}
      />
    </span>
  );
}

// Kontak yang dipilih masuk ke baris isian, tinggal diperiksa namanya
function gabung(baris, kontak) {
  const isian = baris.filter((b) => b.nama.trim() || b.nomor.trim());
  const ada = new Set(isian.map((b) => lengkapkan(tanpaAwalan(b.nomor))));
  const baru = kontak.filter(
    (k) => k.nomor && !ada.has(k.nomor) && ada.add(k.nomor),
  );
  const tanpaNomor = kontak.filter((k) => !k.nomor).length;
  const kembar = kontak.length - tanpaNomor - baru.length;
  const hasil = [
    ...isian,
    ...baru.map((k) => ({
      ...kosong(),
      nama: k.nama,
      nomor: k.nomor.startsWith("62") ? k.nomor.slice(2) : `+${k.nomor}`,
    })),
  ];
  return {
    baris: hasil.length ? hasil : [kosong()],
    kabar: [
      `${baru.length} kontak masuk.`,
      baru.length > 0 && "Periksa namanya, karena tampil di undangan.",
      tanpaNomor > 0 && `${tanpaNomor} dilewati karena nomornya tidak ada.`,
      kembar > 0 && `${kembar} dilewati karena nomornya sama.`,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

// Mengisi beberapa tamu sekaligus. kontak: yang baru dibagikan dari HP.
// Dengan tamu: membetulkan satu yang sudah ada.
export default function IsiManual({
  undangan,
  tamu,
  saringBaru,
  kontak,
  onBeres,
  onTutup,
}) {
  const [awal] = useState(() => kontak && gabung([], kontak));
  const [baris, setBaris] = useState(() =>
    awal
      ? awal.baris
      : tamu
        ? [
            {
              ...tamu,
              nomor: tamu.nomor.startsWith("62")
                ? tamu.nomor.slice(2)
                : `+${tamu.nomor}`,
            },
          ]
        : [kosong(), kosong(), kosong()],
  );
  const [galat, setGalat] = useState("");
  const [proses, mulai] = useTransition();
  const terisi = baris.filter((b) => b.nama.trim() || b.nomor.trim()).length;
  const ubah = (id, isi) =>
    setBaris((lama) => lama.map((b) => (b.id === id ? { ...b, ...isi } : b)));

  const [kabar, setKabar] = useState(awal?.kabar ?? "");
  const kabarRef = useRef(null);
  // Setelah memilih kontak, hasilnya langsung terlihat
  useEffect(() => {
    if (kabar) kabarRef.current?.scrollIntoView({ block: "center" });
  }, [kabar]);
  const masukkan = (kontak) => {
    setGalat("");
    const hasil = gabung(baris, kontak);
    setBaris(hasil.baris);
    setKabar(hasil.kabar);
  };

  const simpan = (e) => {
    e.preventDefault();
    setGalat("");
    const isi = baris
      .map((b, i) => ({
        ke: i + 1,
        nama: b.nama.trim().replace(/\s+/g, " "),
        mentah: b.nomor.trim(),
        nomor: lengkapkan(tanpaAwalan(b.nomor)),
      }))
      .filter((b) => b.nama || b.mentah);
    if (!isi.length) return setGalat("Isi minimal satu tamu.");
    const salah = isi.find((b) => !b.nama || !b.nomor);
    if (salah)
      return setGalat(
        `${tamu ? "" : `Baris ${salah.ke}: `}${salah.nama ? "nomor HP belum benar. Contoh: 85162554117." : "namanya belum diisi."}`,
      );
    const bersih = isi.map(({ nama, nomor }) => ({ nama, nomor }));
    const baru = tamu ? bersih : saringBaru(bersih);
    if (!baru.length) return setGalat("Tamu ini sudah ada di daftar.");
    mulai(async () => {
      const jawab = await (tamu
        ? ubahTamu(tamu.id, baru[0])
        : tambahTamu(undangan, baru));
      if (jawab.galat) setGalat(jawab.galat);
      else
        onBeres(
          baru.length < bersih.length
            ? `${jawab.pesan} ${bersih.length - baru.length} dilewati karena sudah ada.`
            : jawab.pesan,
        );
    });
  };

  return (
    <Jendela judul={tamu ? "Ubah tamu" : "Isi manual"} onTutup={onTutup}>
      {!tamu && <DariKontak onPakai={masukkan} />}
      <p
        ref={kabarRef}
        role="status"
        className="mb-4 rounded-xl bg-hijau-muda px-4 py-3 font-semibold text-hijau-tua empty:hidden lg:rounded"
      >
        {kabar}
      </p>
      <p className="mb-4 text-redup">
        Nama tampil di undangan persis seperti yang ditulis. Angka 62 sudah ada,
        jadi nomornya langsung mulai dari 8.
      </p>
      <form onSubmit={simpan}>
        <ol className="grid gap-3">
          {baris.map((b, i) => (
            <li
              key={b.id}
              className="relative grid gap-2.5 rounded-2xl bg-kabut p-3 sm:grid-cols-[1.4fr_1fr] lg:rounded"
            >
              <input
                aria-label={`Nama tamu ${i + 1}`}
                value={b.nama}
                maxLength={60}
                placeholder="Om Hani dan Bu Andini"
                onChange={(e) => ubah(b.id, { nama: e.target.value })}
                className={`${KOLOM} ${tamu ? "" : "max-sm:pr-12"}`}
              />
              <Nomor
                aria-label={`Nomor HP tamu ${i + 1}, tanpa 62`}
                nilai={b.nomor}
                onUbah={(nomor) => ubah(b.id, { nomor })}
                className={tamu ? "" : "sm:pr-11"}
              />
              {!tamu && baris.length > 1 && (
                <button
                  type="button"
                  aria-label={`Buang baris ${i + 1}`}
                  onClick={() =>
                    setBaris((lama) => lama.filter((x) => x.id !== b.id))
                  }
                  className={`absolute top-4.5 right-4 text-redup sm:top-4 ${gayaTombol("ikon")}`}
                >
                  <X aria-hidden="true" size={18} />
                </button>
              )}
            </li>
          ))}
        </ol>
        {!tamu && (
          <button
            type="button"
            onClick={() => setBaris((lama) => [...lama, kosong()])}
            className={`mt-3 gap-2 max-sm:w-full ${gayaTombol("teks")}`}
          >
            <Plus aria-hidden="true" size={18} />
            Tambah baris
          </button>
        )}
        <p role="alert" className="mt-4 font-semibold text-ceri empty:hidden">
          {galat}
        </p>
        <div className="sticky bottom-0 -mx-5 mt-4 -mb-5 border-t border-garis bg-white px-5 py-3 md:-mx-7 md:-mb-7 md:px-7">
          <button
            type="submit"
            disabled={proses}
            className={`max-sm:w-full ${gayaTombol("utama")}`}
          >
            {proses
              ? "Menyimpan"
              : terisi > 1
                ? `Simpan ${terisi} tamu`
                : "Simpan"}
          </button>
        </div>
      </form>
    </Jendela>
  );
}
