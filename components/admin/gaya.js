import { FOKUS, TOMBOL_KECIL } from "@/components/landing/gaya";

export const KOLOM = `min-h-12 w-full rounded border-[1.5px] border-tepi bg-white px-3 py-2 text-tinta max-lg:min-h-13 max-lg:rounded-xl max-lg:border max-lg:px-4 placeholder:text-redup ${FOKUS}`;

// Laptop: daftar bergaris. HP: kartu putih bersudut bulat, seperti aplikasi.
export const DAFTAR =
  "border-t border-garis max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white max-lg:px-4 max-lg:*:last:border-0";

const TOMBOL = {
  utama: `${TOMBOL_KECIL} max-lg:min-h-13 max-lg:rounded-xl max-lg:px-6 active:scale-[0.98] disabled:opacity-60 ${FOKUS}`,
  garis: `inline-flex min-h-12 cursor-pointer items-center justify-center rounded border-[1.5px] border-tinta px-4 font-bold max-lg:rounded-xl max-lg:border-garis max-lg:bg-white hover:bg-kabut active:scale-[0.98] disabled:opacity-60 ${FOKUS}`,
  teks: `inline-flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-[5px] hover:text-ceri disabled:opacity-60 ${FOKUS}`,
  ikon: `grid size-10 cursor-pointer place-items-center rounded-full hover:bg-kabut active:bg-tinta/10 disabled:opacity-40 ${FOKUS}`,
};
export const gayaTombol = (gaya) => TOMBOL[gaya];
