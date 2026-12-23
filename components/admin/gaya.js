import { FOKUS, TOMBOL_KECIL } from "@/components/landing/gaya";

export const KOLOM = `min-h-12 w-full rounded border-[1.5px] border-tepi bg-white px-3 py-2 text-tinta placeholder:text-redup ${FOKUS}`;

const TOMBOL = {
  utama: `${TOMBOL_KECIL} disabled:opacity-60 ${FOKUS}`,
  garis: `inline-flex min-h-12 cursor-pointer items-center justify-center rounded border-[1.5px] border-tinta px-4 font-bold hover:bg-kabut disabled:opacity-60 ${FOKUS}`,
  teks: `inline-flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-[5px] hover:text-ceri disabled:opacity-60 ${FOKUS}`,
};
export const gayaTombol = (gaya) => TOMBOL[gaya];
