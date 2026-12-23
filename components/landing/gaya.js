// Kelas Tailwind yang dipakai berulang di halaman depan
export const WADAH = "mx-auto w-full max-w-[1320px] px-5 md:px-10 lg:px-15";
export const JUDUL =
  "text-balance text-[clamp(34px,4.2vw,58px)] font-bold leading-[1.05] tracking-[-0.035em] [word-spacing:0.05em]";

// ATURAN UKURAN, berlaku untuk semua tombol dan jarak di website.
// Tombol punya tiga ukuran. Ruang kiri kanannya kira-kira setengah tingginya,
// jadi selalu seimbang. Paling kecil 44px supaya pas untuk jari.
//   besar   HP 52px, laptop 56px   ajakan utama di halaman
//   sedang  48px                   formulir dan kartu
//   kecil   44px                   pendamping, link, dan pilihan
// Sudutnya 4px di laptop dan 12px di HP dan tablet, sama dengan kolom isian.
// Jarak: judul ke penjelasan mt-4, penjelasan ke isi mt-10, antarkolom isian
// gap-5, antartombol gap-3 (gap-2 untuk yang kecil), ikon ke tulisan gap-2,
// antarbagian halaman py-18 dan lg:py-28.
export const UKURAN = {
  besar: "min-h-13 px-6 py-2.5 text-base lg:min-h-14 lg:px-7 lg:text-lg",
  sedang: "min-h-12 px-5 py-2.5 text-base",
  kecil: "min-h-11 px-4 py-2 text-base",
};
export const DASAR =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded text-center max-lg:rounded-xl leading-tight font-bold transition-colors";

const CERI = "bg-ceri text-white hover:bg-ceri-tua";
export const TOMBOL_UTAMA = `${DASAR} ${UKURAN.besar} ${CERI}`;
export const TOMBOL_KECIL = `${DASAR} ${UKURAN.sedang} ${CERI} whitespace-nowrap`;
export const TOMBOL_TERANG = `${DASAR} ${UKURAN.besar} bg-white text-tinta hover:bg-kabut`;
export const TOMBOL_GELAP = `${DASAR} ${UKURAN.besar} bg-tinta text-white hover:bg-black`;
export const TOMBOL_GARIS = `${DASAR} ${UKURAN.besar} border-[1.5px] border-current`;
// Pengganti link bergaris bawah: tombol lembut yang aman di latar terang apa pun
export const TAUTAN = `${DASAR} ${UKURAN.kecil} bg-tinta/8 hover:bg-tinta hover:text-white`;
// Sama, untuk latar gelap
export const TAUTAN_TERANG = `${DASAR} ${UKURAN.kecil} bg-white/15 text-white hover:bg-white hover:text-tinta`;
// Link di tengah kalimat
export const TAUTAN_TEKS =
  "font-bold text-ceri transition-colors hover:text-ceri-tua";

export const FOKUS =
  "outline-offset-3 focus-visible:outline-3 focus-visible:outline-ceri";
export const FOKUS_TERANG =
  "outline-offset-3 focus-visible:outline-3 focus-visible:outline-white";

export const pilihan = (aktif) =>
  `inline-flex cursor-pointer items-center justify-center gap-2 rounded border-[1.5px] border-tinta font-semibold max-lg:rounded-xl transition-colors ${UKURAN.kecil} ${
    aktif ? "bg-tinta text-white" : "bg-transparent text-tinta hover:bg-tinta/8"
  }`;
