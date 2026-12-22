import { FOKUS, FOKUS_TERANG, TOMBOL_TERANG } from "./gaya";

const SENDIRI = [
  "Pilih tema, lalu isi nama, acara, foto, dan lagu.",
  "Lihat hasilnya langsung sambil mengedit.",
  "Bayar, undangan langsung jadi dan siap disebar.",
];
const ADMIN = [
  "Kirim nama, acara, dan fotomu ke admin.",
  "Admin yang menyusun undangannya.",
  "Kamu cek, minta revisi kalau perlu, lalu sebar.",
];

function Langkah({ daftar }) {
  return (
    <ol className="text-[17px] lg:text-lg">
      {daftar.map((isi, i) => (
        <li
          key={isi}
          className="flex gap-4 border-t-[1.5px] border-current/30 py-3.5"
        >
          <span className="w-5 shrink-0 font-extrabold">{i + 1}</span>
          {isi}
        </li>
      ))}
    </ol>
  );
}

const SISI =
  "flex flex-col gap-7 px-5 py-14 md:px-10 lg:py-24 lg:first:pl-[max(60px,calc((100vw-1200px)/2))] lg:first:pr-16 lg:last:pr-[max(60px,calc((100vw-1200px)/2))] lg:last:pl-16";
const JUDUL_SISI =
  "text-[clamp(38px,4.6vw,68px)] leading-none font-extrabold tracking-[-0.045em]";

export default function DuaCara({ onChat }) {
  return (
    <section
      id="cara"
      aria-label="Dua cara membuat undangan"
      className="grid md:grid-cols-2"
    >
      <div className={`${SISI} bg-[#FFC93C]`}>
        <h2 className={JUDUL_SISI}>
          Edit sendiri,
          <br />
          bayar, jadi.
        </h2>
        <Langkah daftar={SENDIRI} />
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href="#demo"
            className={`inline-flex min-h-14 items-center rounded bg-tinta px-7 text-lg font-bold text-white transition-colors hover:bg-black ${FOKUS}`}
          >
            Coba edit
          </a>
          <p className="font-semibold">Bisa di semua paket.</p>
        </div>
      </div>
      <div className={`${SISI} bg-[#17301F] text-white`}>
        <h2 className={JUDUL_SISI}>
          Dibuatkan admin,
          <br />
          terima beres.
        </h2>
        <Langkah daftar={ADMIN} />
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            onClick={onChat}
            className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
          >
            Titip ke admin
          </button>
          <p className="font-semibold">Mulai dari paket Lengkap.</p>
        </div>
      </div>
    </section>
  );
}
