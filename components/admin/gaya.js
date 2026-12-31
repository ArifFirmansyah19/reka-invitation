import { DASAR, FOKUS, TOMBOL_KECIL, UKURAN } from "@/components/landing/gaya";

export const KOLOM = `min-h-12 w-full rounded border-[1.5px] border-tepi bg-white px-3 py-2 text-tinta max-lg:min-h-13 max-lg:rounded-xl max-lg:border max-lg:px-4 placeholder:font-normal placeholder:text-redup/65 ${FOKUS}`;

// Laptop: daftar bergaris. HP: kartu putih bersudut bulat, seperti aplikasi.
export const DAFTAR =
  "border-t border-garis max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white max-lg:px-4 max-lg:*:last:border-0";

const TOMBOL = {
  utama: `${TOMBOL_KECIL} max-lg:min-h-13 max-lg:rounded-xl max-lg:px-6 active:scale-[0.98] disabled:opacity-60 ${FOKUS}`,
  garis: `${DASAR} ${UKURAN.sedang} border-[1.5px] border-tinta bg-white text-tinta max-lg:rounded-xl max-lg:border-garis hover:bg-kabut active:scale-[0.98] disabled:opacity-60 ${FOKUS}`,
  teks: `${DASAR} ${UKURAN.kecil} bg-tinta/8 hover:bg-tinta hover:text-white active:scale-[0.98] disabled:opacity-60 max-lg:rounded-xl ${FOKUS}`,
  ikon: `grid size-10 cursor-pointer place-items-center rounded-full hover:bg-kabut active:bg-tinta/10 disabled:opacity-40 ${FOKUS}`,
};
// Tombol yang membuka WhatsApp, dipasangkan dengan IkonWa
export const TOMBOL_WA = `${DASAR} ${UKURAN.sedang} rounded-xl bg-hijau-muda text-hijau-tua hover:bg-hijau hover:text-white active:scale-[0.98] ${FOKUS}`;
// Untuk satu tindakan yang menggembirakan: uang sudah diterima
export const TOMBOL_HIJAU = `${DASAR} ${UKURAN.sedang} min-h-14 rounded-xl bg-hijau text-white hover:bg-hijau-tua active:scale-[0.98] disabled:opacity-60 ${FOKUS}`;
export const gayaTombol = (gaya) => TOMBOL[gaya];
