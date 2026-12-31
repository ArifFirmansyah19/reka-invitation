"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FOKUS, FOKUS_TERANG } from "@/components/landing/gaya";
import { petaAman } from "@/lib/peta";
import { uraiTanggal } from "@/lib/tanggal";
import NamaLengkap from "./NamaLengkap";
import { useJudul } from "./Susun";
import { kirimUcapan } from "./aksi";
import AyatArab, { pakaiArti } from "./AyatArab";

export const JARAK = "px-6 py-16";
export const TOMBOL = `inline-flex min-h-12 cursor-pointer items-center justify-center rounded border-[1.5px] border-current px-5 font-bold ${FOKUS_TERANG}`;

export function Judul({ tema, children, gelap = false }) {
  const judul = useJudul(children);
  return (
    <h2
      className="text-[34px] leading-[1.15]"
      style={{ fontFamily: tema.font, color: gelap ? tema.gelap : tema.aksen }}
    >
      {judul}
    </h2>
  );
}

const SELISIH = { WIB: 7, WITA: 8, WIT: 9 };

// "08.30" waktu setempat menjadi waktu UTC
function waktuUtc({ tanggal, zona = "WIB" }, jam) {
  const [j, menit] = jam.split(".").map(Number);
  return uraiTanggal(tanggal).utc + ((j - SELISIH[zona]) * 60 + menit) * 60000;
}

// Acara dikelompokkan menurut hari dan tempatnya. Kalau semuanya sama, hasilnya
// satu kelompok saja.
export function kelompokAcara(data) {
  const hasil = [];
  for (const a of data.acara) {
    const tanggal = a.tanggal || data.tanggal;
    const tempat = a.tempat
      ? { nama: a.tempat, alamat: a.alamat ?? "", peta: a.peta ?? "" }
      : data.tempat;
    const kunci = [tanggal, tempat.nama, tempat.alamat].join("|");
    const ada = hasil.find((k) => k.kunci === kunci);
    if (ada) ada.acara.push(a);
    else hasil.push({ kunci, tanggal, tempat, acara: [a] });
  }
  return hasil;
}

const lokasi = ({ nama, alamat }) => [nama, alamat].filter(Boolean).join(", ");

// Link yang ditempel pengantin didahulukan, kalau tidak ada dicari alamatnya
export const tautanPeta = (tempat) =>
  petaAman(tempat.peta) ||
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: lokasi(tempat) })}`;

export function tautanKalender(data, kelompok = kelompokAcara(data)[0]) {
  const { tanggal, tempat, acara } = kelompok;
  const cap = (jam) =>
    new Date(waktuUtc({ tanggal, zona: data.zona }, jam))
      .toISOString()
      .replace(/[-:]|\.\d{3}/g, "");
  const isian = new URLSearchParams({
    action: "TEMPLATE",
    text: `Pernikahan ${data.wanita.panggilan} dan ${data.pria.panggilan}`,
    dates: `${cap(acara[0].mulai)}/${cap(acara.at(-1).selesai || "23.00")}`,
    location: lokasi(tempat),
  });
  return `https://calendar.google.com/calendar/render?${isian}`;
}

// Sapaan pertama di bawah sampul. Salam dan kalimatnya bisa diganti pengantin.
export function Sapaan({ data, tamu }) {
  const { salam = "Halo", pembuka } = data.susun ?? {};
  if (!pembuka)
    return (
      <>
        {salam} {tamu}, kami mengundangmu ke hari pernikahan kami.
      </>
    );
  return (
    <>
      {salam} {tamu},
      <span className="mt-2 block whitespace-pre-line">{pembuka}</span>
    </>
  );
}

// Sisa waktu menuju acara pertama, diperbarui tiap detik
export function useSisaWaktu(data) {
  const [pertama] = data.acara;
  const target = waktuUtc(
    { tanggal: pertama.tanggal || data.tanggal, zona: data.zona },
    pertama.mulai,
  );
  const [sekarang, setSekarang] = useState(() => Date.now());
  useEffect(() => {
    const jeda = setInterval(() => setSekarang(Date.now()), 1000);
    return () => clearInterval(jeda);
  }, []);
  const detik = Math.max(0, Math.floor((target - sekarang) / 1000));
  return [
    ["Hari", Math.floor(detik / 86400)],
    ["Jam", Math.floor(detik / 3600) % 24],
    ["Menit", Math.floor(detik / 60) % 60],
    ["Detik", detik % 60],
  ];
}

export function HitungMundur({ tema, data }) {
  const bagian = useSisaWaktu(data);
  return (
    <section
      aria-label="Hitung mundur"
      className="px-6 py-9"
      style={{ backgroundColor: tema.aksen, color: tema.gelap }}
    >
      <div role="timer" className="grid grid-cols-4 text-center">
        {bagian.map(([nama, nilai]) => (
          <p key={nama}>
            <span className="block text-[38px] leading-none font-extrabold tracking-[-0.03em] tabular-nums">
              {nilai}
            </span>
            {nama}
          </p>
        ))}
      </div>
    </section>
  );
}

export const Instagram = ({ nama, className = "" }) =>
  nama ? (
    <a
      href={`https://www.instagram.com/${nama}/`}
      target="_blank"
      rel="noopener noreferrer"
      className={`mt-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 ${FOKUS_TERANG} ${className}`}
    >
      @{nama}
    </a>
  ) : null;

export function Kutipan({ tema, data }) {
  const { teks, sumber } = data.kutipan ?? {};
  if (!teks) return null;
  return (
    <blockquote className={JARAK}>
      <AyatArab k={data.kutipan} warna={tema.aksen} className="px-5" />
      {pakaiArti(data.kutipan) && (
        <p
          className="text-2xl leading-snug text-balance"
          style={{ color: tema.aksen }}
        >
          {teks}
        </p>
      )}
      {sumber && <footer className="mt-4">{sumber}</footer>}
    </blockquote>
  );
}

export function Turut({ tema, data }) {
  if (!data.turut?.length) return null;
  return (
    <section className={JARAK}>
      <Judul tema={tema}>Turut mengundang</Judul>
      <ul className="mt-5 flex flex-col gap-1.5 text-lg">
        {data.turut.map((nama, i) => (
          <li key={i}>{nama}</li>
        ))}
      </ul>
    </section>
  );
}

export function Busana({ tema, data }) {
  const { catatan, warna = [] } = data.busana ?? {};
  if (!catatan && !warna.length) return null;
  return (
    <section className={JARAK}>
      <Judul tema={tema}>Warna busana</Judul>
      {catatan && <p className="mt-3 max-w-[34ch]">{catatan}</p>}
      {warna.length > 0 && (
        <ul className="mt-6 flex" aria-label="Pilihan warna">
          {warna.map((w, i) => (
            <li
              key={i}
              aria-label={`Warna ${i + 1}`}
              className="-mr-3 size-18 rounded-full border-2"
              style={{ backgroundColor: w, borderColor: tema.gelap }}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export function Siaran({ tema, data }) {
  if (!data.siaran) return null;
  return (
    <section className={JARAK}>
      <Judul tema={tema}>Belum bisa datang?</Judul>
      <p className="mt-3 max-w-[34ch]">
        Ikuti acaranya dari rumah lewat siaran langsung.
      </p>
      <a
        href={data.siaran}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-5 ${TOMBOL}`}
      >
        Buka siaran
      </a>
    </section>
  );
}

export function Mempelai({ tema, data }) {
  return (
    <section className={`${JARAK} flex flex-col gap-12 text-center`}>
      {[data.wanita, data.pria].map((orang, i) => (
        <div key={i}>
          {tema.mempelai[i] && (
            <div
              role="img"
              aria-label={`Foto ${orang.panggilan}`}
              className="mx-auto mb-5 aspect-3/4 w-[62%]"
              style={{ background: tema.mempelai[i] }}
            />
          )}
          <div className="px-6">
            <Judul tema={tema}>
              <NamaLengkap nama={orang.lengkap} />
            </Judul>
          </div>
          <p className="mt-2">{orang.keluarga}</p>
          <Instagram nama={orang.instagram} />
        </div>
      ))}
    </section>
  );
}

export function Acara({ tema, data }) {
  return (
    <section
      className={`${JARAK} flex flex-col gap-14`}
      style={{ backgroundColor: tema.aksen, color: tema.gelap }}
    >
      {kelompokAcara(data).map((k) => (
        <div key={k.kunci}>
          <Judul tema={tema} gelap>
            {uraiTanggal(k.tanggal).panjang}
          </Judul>
          <dl className="mt-6">
            {k.acara.map((a) => (
              <div
                key={a.nama}
                className="flex justify-between border-t-[1.5px] border-current/40 py-3.5 text-lg"
              >
                <dt className="font-bold">{a.nama}</dt>
                <dd>
                  {a.mulai} {a.selesai ? `sampai ${a.selesai}` : ""}{" "}
                  {data.zona ?? "WIB"}
                </dd>
              </div>
            ))}
          </dl>
          <p className="border-t-[1.5px] border-current/40 pt-3.5">
            <strong className="block text-lg">{k.tempat.nama}</strong>
            {k.tempat.alamat}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href={tautanPeta(k.tempat)}
              target="_blank"
              rel="noopener noreferrer"
              className={TOMBOL}
            >
              Buka peta
            </a>
            <a
              href={tautanKalender(data, k)}
              target="_blank"
              rel="noopener noreferrer"
              className={TOMBOL}
            >
              Simpan ke kalender
            </a>
          </div>
        </div>
      ))}
    </section>
  );
}

export function Cerita({ tema, data }) {
  return (
    <section className={JARAK}>
      <Judul tema={tema}>Cerita kami</Judul>
      <ol className="mt-7 flex flex-col gap-8">
        {data.cerita.map((c) => (
          <li
            key={`${c.waktu}${c.judul}`}
            className="grid grid-cols-[72px_1fr] gap-x-4"
          >
            <p className="font-bold" style={{ color: tema.aksen }}>
              {c.waktu}
            </p>
            <div>
              <h3 className="text-lg font-bold">{c.judul}</h3>
              <p>{c.isi}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Galeri({ tema }) {
  return (
    <section aria-label="Galeri foto" className="grid grid-cols-2 gap-2 px-2">
      {[tema.foto, ...tema.galeri].map((gambar, i) => (
        <div
          key={gambar}
          role="img"
          aria-label={`Foto ${i + 1}`}
          className={i === 0 ? "col-span-2 aspect-4/3" : "aspect-3/4"}
          style={{ background: gambar }}
        />
      ))}
    </section>
  );
}

export function AjakBooth({ tema, href }) {
  return (
    <section
      className={`${JARAK} text-center`}
      style={{ backgroundColor: tema.aksen, color: tema.gelap }}
    >
      <Judul tema={tema} gelap>
        Foto bareng yuk
      </Judul>
      <p className="mx-auto mt-3 max-w-[30ch]">
        Bergaya di RekaBooth dari HP kamu. Fotonya langsung sampai ke kami.
      </p>
      <a
        href={href}
        className={`mt-6 inline-flex min-h-13 items-center rounded px-7 text-lg font-bold ${FOKUS}`}
        style={{ backgroundColor: tema.gelap, color: tema.aksen }}
      >
        Buka RekaBooth
      </a>
    </section>
  );
}

export const ISIAN =
  "min-h-12 w-full rounded border-[1.5px] border-tepi bg-white px-3.5 py-2.5 text-tinta";

// Daftar ucapan dan pengirimannya, dipakai semua tampilan formulir kehadiran
export function useUcapan(data, slug) {
  const [daftar, setDaftar] = useState(data.ucapan);
  const [status, setStatus] = useState("");
  const [mengirim, setMengirim] = useState(false);
  const kirim = async (e) => {
    e.preventDefault();
    const formulir = e.currentTarget;
    const isi = new FormData(formulir);
    const nama = String(isi.get("nama")).trim();
    const pesan = String(isi.get("pesan")).trim();
    if (!nama || mengirim) return;
    if (slug) {
      setMengirim(true);
      const galat = await kirimUcapan({
        slug,
        nama,
        hadir: isi.get("hadir") === "ya",
        pesan,
      }).catch(() => "Belum terkirim. Cek internet, lalu coba lagi.");
      setMengirim(false);
      if (galat) return setStatus(galat);
    }
    if (pesan) setDaftar((lama) => [{ nama, pesan }, ...lama]);
    setStatus(
      isi.get("hadir") === "ya"
        ? `Terima kasih ${nama}, sampai jumpa di sana!`
        : `Terima kasih ${nama} sudah memberi kabar.`,
    );
    formulir.reset();
  };
  return { daftar, status, mengirim, kirim };
}

export function Ucapan({ tema, data, slug }) {
  const { daftar, status, mengirim, kirim } = useUcapan(data, slug);
  return (
    <section className={JARAK}>
      <Judul tema={tema}>Bisa hadir?</Judul>
      <form onSubmit={kirim} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 font-semibold">
          Nama
          <input
            name="nama"
            required
            maxLength={40}
            autoComplete="name"
            className={`${ISIAN} font-normal ${FOKUS}`}
          />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold">
          Kehadiran
          <select
            name="hadir"
            className={`${ISIAN} font-normal ${FOKUS}`}
            defaultValue="ya"
          >
            <option value="ya">Hadir</option>
            <option value="tidak">Belum bisa</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 font-semibold">
          Ucapan
          <textarea
            name="pesan"
            rows={3}
            maxLength={300}
            className={`${ISIAN} font-normal ${FOKUS}`}
          />
        </label>
        <button
          type="submit"
          disabled={mengirim}
          className={`min-h-13 cursor-pointer rounded text-lg font-bold ${FOKUS_TERANG}`}
          style={{ backgroundColor: tema.aksen, color: tema.gelap }}
        >
          {mengirim ? "Mengirim" : "Kirim"}
        </button>
        <p aria-live="polite" className="font-semibold empty:hidden">
          {status}
        </p>
        {!slug && (
          <p className="text-[15px]">
            Ini demo, jadi jawabanmu tidak disimpan.
          </p>
        )}
      </form>
      <ul className="mt-9">
        {daftar.map((u, i) => (
          <li
            key={`${daftar.length - i}`}
            className="border-t border-white/30 py-4 wrap-anywhere"
          >
            <p className="font-bold">{u.nama}</p>
            <p>{u.pesan}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function useSalin() {
  const [status, setStatus] = useState("");
  const salin = async (a) => {
    try {
      await navigator.clipboard.writeText(a.nomor.replace(/[\s-]/g, ""));
      setStatus(`Nomor ${a.bank} disalin.`);
    } catch {
      setStatus("Belum tersalin. Tekan lama nomornya untuk menyalin.");
    }
  };
  return { status, salin };
}

export function Amplop({ tema, data }) {
  const { status, salin } = useSalin();
  if (!data.amplop?.length) return null;
  return (
    <section
      className={JARAK}
      style={{ backgroundColor: tema.aksen, color: tema.gelap }}
    >
      <Judul tema={tema} gelap>
        Amplop digital
      </Judul>
      <p className="mt-3">
        Doa restumu sudah cukup. Kalau ingin mengirim hadiah, bisa lewat sini.
      </p>
      <ul className="mt-6">
        {data.amplop.map((a, i) => (
          <li key={i} className="border-t-[1.5px] border-current/40 py-5">
            <p className="font-semibold">{a.bank || "QRIS"}</p>
            {a.gambar ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.gambar}
                  alt={`Kode ${a.bank || "QRIS"} ${a.nama}`}
                  className="mt-3 w-full max-w-72 rounded bg-white p-3"
                />
                {a.nama && <p className="mt-2">atas nama {a.nama}</p>}
                <a
                  href={`${a.gambar}?download=qris.jpg`}
                  className={`mt-4 ${TOMBOL}`}
                >
                  Simpan gambarnya
                </a>
              </>
            ) : (
              <>
                <p className="text-[28px] leading-tight font-extrabold tracking-[-0.02em] tabular-nums wrap-anywhere">
                  {a.nomor}
                </p>
                {a.nama && <p>atas nama {a.nama}</p>}
                <button
                  type="button"
                  onClick={() => salin(a)}
                  aria-label={`Salin nomor ${a.bank}`}
                  className={`mt-3 ${TOMBOL}`}
                >
                  Salin nomor
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="font-semibold empty:hidden">
        {status}
      </p>
    </section>
  );
}

export function Penutup({ tema, data }) {
  return (
    <section className="px-6 pt-20 pb-28 text-center">
      <p className="mx-auto max-w-[34ch] whitespace-pre-line">
        {data.susun?.penutup ??
          "Terima kasih sudah jadi bagian dari cerita kami."}
      </p>
      <div className="mt-5">
        <Judul tema={tema}>
          {data.wanita.panggilan} &amp; {data.pria.panggilan}
        </Judul>
      </div>
      <Link
        href="/"
        target="_top"
        className={`mt-12 inline-flex min-h-11 items-center underline underline-offset-4 ${FOKUS_TERANG}`}
      >
        Dibuat dengan Reka
      </Link>
    </section>
  );
}
