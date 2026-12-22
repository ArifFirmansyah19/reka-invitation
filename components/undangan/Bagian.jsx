"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FOKUS, FOKUS_TERANG } from "@/components/landing/gaya";
import { uraiTanggal } from "@/lib/tanggal";

const JARAK = "px-6 py-16";
const TOMBOL = `inline-flex min-h-12 cursor-pointer items-center justify-center rounded border-[1.5px] border-current px-5 font-bold ${FOKUS_TERANG}`;

function Judul({ tema, children, gelap = false }) {
  return (
    <h2
      className="text-[34px] leading-[1.15]"
      style={{ fontFamily: tema.font, color: gelap ? tema.gelap : tema.aksen }}
    >
      {children}
    </h2>
  );
}

// "08.30" WIB menjadi waktu UTC
function waktuUtc(tanggal, jam) {
  const [j, menit] = jam.split(".").map(Number);
  return uraiTanggal(tanggal).utc + ((j - 7) * 60 + menit) * 60000;
}

export function HitungMundur({ tema, data }) {
  const target = waktuUtc(data.tanggal, data.acara[0].mulai);
  const [sekarang, setSekarang] = useState(() => Date.now());
  useEffect(() => {
    const jeda = setInterval(() => setSekarang(Date.now()), 1000);
    return () => clearInterval(jeda);
  }, []);
  const detik = Math.max(0, Math.floor((target - sekarang) / 1000));
  const bagian = [
    ["Hari", Math.floor(detik / 86400)],
    ["Jam", Math.floor(detik / 3600) % 24],
    ["Menit", Math.floor(detik / 60) % 60],
    ["Detik", detik % 60],
  ];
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

export function Mempelai({ tema, data }) {
  return (
    <section className={`${JARAK} flex flex-col gap-12 text-center`}>
      {[data.wanita, data.pria].map((orang, i) => (
        <div key={orang.lengkap}>
          <div
            role="img"
            aria-label={`Foto ${orang.panggilan}`}
            className="mx-auto aspect-3/4 w-[62%]"
            style={{ background: tema.mempelai[i] }}
          />
          <div className="mt-5">
            <Judul tema={tema}>{orang.lengkap}</Judul>
          </div>
          <p className="mt-2">{orang.keluarga}</p>
        </div>
      ))}
    </section>
  );
}

export function Acara({ tema, data }) {
  const { tempat, acara } = data;
  const tanggal = uraiTanggal(data.tanggal);
  const cap = (jam) =>
    new Date(waktuUtc(data.tanggal, jam))
      .toISOString()
      .replace(/[-:]|\.\d{3}/g, "");
  const kalender = new URLSearchParams({
    action: "TEMPLATE",
    text: `Pernikahan ${data.wanita.panggilan} dan ${data.pria.panggilan}`,
    dates: `${cap(acara[0].mulai)}/${cap(acara.at(-1).selesai)}`,
    location: `${tempat.nama}, ${tempat.alamat}`,
  });
  const peta = new URLSearchParams({
    api: "1",
    query: `${tempat.nama}, ${tempat.alamat}`,
  });
  return (
    <section
      className={JARAK}
      style={{ backgroundColor: tema.aksen, color: tema.gelap }}
    >
      <Judul tema={tema} gelap>
        {tanggal.panjang}
      </Judul>
      <dl className="mt-6">
        {acara.map((a) => (
          <div
            key={a.nama}
            className="flex justify-between border-t-[1.5px] border-current/40 py-3.5 text-lg"
          >
            <dt className="font-bold">{a.nama}</dt>
            <dd>
              {a.mulai} sampai {a.selesai} WIB
            </dd>
          </div>
        ))}
      </dl>
      <p className="border-t-[1.5px] border-current/40 pt-3.5">
        <strong className="block text-lg">{tempat.nama}</strong>
        {tempat.alamat}
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <a
          href={`https://www.google.com/maps/search/?${peta}`}
          target="_blank"
          rel="noopener noreferrer"
          className={TOMBOL}
        >
          Buka peta
        </a>
        <a
          href={`https://calendar.google.com/calendar/render?${kalender}`}
          target="_blank"
          rel="noopener noreferrer"
          className={TOMBOL}
        >
          Simpan ke kalender
        </a>
      </div>
    </section>
  );
}

export function Cerita({ tema, data }) {
  return (
    <section className={JARAK}>
      <Judul tema={tema}>Cerita kami</Judul>
      <ol className="mt-7 flex flex-col gap-8">
        {data.cerita.map((c) => (
          <li key={c.waktu} className="grid grid-cols-[72px_1fr] gap-x-4">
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

const ISIAN =
  "min-h-12 w-full rounded border-[1.5px] border-tepi bg-white px-3.5 py-2.5 text-tinta";

export function Ucapan({ tema, data }) {
  const [daftar, setDaftar] = useState(data.ucapan);
  const [status, setStatus] = useState("");
  const kirim = (e) => {
    e.preventDefault();
    const isi = new FormData(e.currentTarget);
    const nama = String(isi.get("nama")).trim();
    const pesan = String(isi.get("pesan")).trim();
    if (!nama) return;
    if (pesan) setDaftar((lama) => [{ nama, pesan }, ...lama]);
    setStatus(
      isi.get("hadir") === "ya"
        ? `Terima kasih ${nama}, sampai jumpa di sana!`
        : `Terima kasih ${nama} sudah memberi kabar.`,
    );
    e.currentTarget.reset();
  };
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
          className={`min-h-13 cursor-pointer rounded text-lg font-bold ${FOKUS_TERANG}`}
          style={{ backgroundColor: tema.aksen, color: tema.gelap }}
        >
          Kirim
        </button>
        <p aria-live="polite" className="font-semibold empty:hidden">
          {status}
        </p>
        <p className="text-[15px]">Ini demo, jadi jawabanmu tidak disimpan.</p>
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

export function Amplop({ tema, data }) {
  const { bank, nomor, nama } = data.amplop;
  const [status, setStatus] = useState("");
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(nomor);
      setStatus("Nomor rekening disalin.");
    } catch {
      setStatus("Belum tersalin. Tekan lama nomornya untuk menyalin.");
    }
  };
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
      <p className="mt-6 text-[30px] leading-tight font-extrabold tracking-[-0.02em]">
        {nomor}
      </p>
      <p>
        {bank}, atas nama {nama}
      </p>
      <button type="button" onClick={salin} className={`mt-5 ${TOMBOL}`}>
        Salin nomor
      </button>
      <p aria-live="polite" className="mt-3 font-semibold empty:hidden">
        {status}
      </p>
    </section>
  );
}

export function Penutup({ tema, data, kredit }) {
  return (
    <section className="px-6 pt-20 pb-28 text-center">
      <p>Terima kasih sudah jadi bagian dari cerita kami.</p>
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
      {kredit && <p className="mt-2 text-[15px]">Musik: {kredit}</p>}
    </section>
  );
}
