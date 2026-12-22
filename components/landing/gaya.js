// Kelas Tailwind yang dipakai berulang di halaman depan
export const WADAH = "mx-auto w-full max-w-[1320px] px-5 md:px-10 lg:px-15";
export const JUDUL =
  "text-balance text-[clamp(34px,4.2vw,58px)] font-bold leading-[1.05] tracking-[-0.035em] [word-spacing:0.05em]";
export const TOMBOL_UTAMA =
  "inline-flex min-h-14 cursor-pointer items-center justify-center rounded bg-ceri px-7 text-lg font-bold text-white transition-colors hover:bg-[#96092c]";
export const TOMBOL_KECIL =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded bg-ceri px-4 font-bold whitespace-nowrap text-white transition-colors hover:bg-[#96092c]";
export const TOMBOL_TERANG =
  "inline-flex min-h-14 cursor-pointer items-center justify-center rounded bg-white px-7 text-lg font-bold text-tinta transition-colors hover:bg-kabut";
export const TOMBOL_GARIS =
  "inline-flex min-h-14 cursor-pointer items-center justify-center rounded border-[1.5px] border-current px-6 text-lg font-bold";
export const TAUTAN =
  "inline-flex min-h-11 items-center font-bold underline underline-offset-[5px] hover:text-ceri";
export const FOKUS =
  "outline-offset-3 focus-visible:outline-3 focus-visible:outline-ceri";
export const FOKUS_TERANG =
  "outline-offset-3 focus-visible:outline-3 focus-visible:outline-white";

export const pilihan = (aktif) =>
  `cursor-pointer rounded border-[1.5px] border-tinta px-4 font-semibold transition-colors ${
    aktif ? "bg-tinta text-white" : "bg-transparent text-tinta hover:bg-tinta/8"
  }`;
