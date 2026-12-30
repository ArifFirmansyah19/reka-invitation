import gaya from "./GerakSampul.module.css";

// Potongan gerak untuk sampul. Semuanya baru bergerak di dalam wadah berkelas
// gaya.gerak, jadi di katalog sampulnya tetap diam dan ringan. Posisi awal tiap
// gerakan sama dengan gambar diamnya.
export { gaya };

// Ditaruh di dalam kotak foto: fotonya mendekat dan menjauh pelan
export const Napas = () => <span aria-hidden="true" className={gaya.napas} />;

// letak dari kiri, lebar, lama jatuh, ayunan
const JATUH = [
  [7, 4.4, 9, 12],
  [21, 3.4, 12, -9],
  [35, 4, 10.5, 14],
  [49, 3.2, 13, -12],
  [63, 4.6, 9.8, 8],
  [77, 3.6, 11.5, -14],
  [90, 4.2, 10, -8],
  [14, 3, 14, 16],
  [70, 3, 13.5, 11],
];
const BENTUK = {
  kelopak: "M10 0C18 8 18 20 10 28C2 20 2 8 10 0z",
  daun: "M10 0C17 6 18 17 10 28C2 17 3 6 10 0zM10 6v16",
};

// Kelopak atau daun yang berjatuhan. warna boleh beberapa, dipakai bergiliran.
export const Luruh = ({ warna, bentuk = "kelopak", jumlah = 7 }) => (
  <div aria-hidden="true" className={gaya.hujan}>
    {JATUH.slice(0, jumlah).map(([kiri, lebar, lama, ayun], i) => (
      <svg
        key={kiri}
        viewBox="0 0 20 28"
        className={gaya.jatuh}
        style={{
          left: `${kiri}%`,
          width: `${lebar}cqi`,
          animationDuration: `${lama}s`,
          animationDelay: `${-((i * 3.7) % lama)}s`,
          "--ayun": `${ayun}cqi`,
        }}
      >
        <path d={BENTUK[bentuk]} fill={warna[i % warna.length]} />
      </svg>
    ))}
  </div>
);

// Kelopak anggrek dari foto: sedikit, besar, dan jatuhnya lambat.
// letak dari kiri, lebar, lama jatuh, ayunan, gambar
const KELOPAK_ANGGREK = [
  [12, 7, 17, 15, 1],
  [38, 5, 22, -12, 3],
  [60, 6.4, 19, 13, 2],
  [82, 4.6, 24, -16, 1],
  [26, 4.2, 26, 10, 2],
];
export const LuruhAnggrek = ({ jumlah = 5 }) => (
  <div aria-hidden="true" className={gaya.hujan}>
    {KELOPAK_ANGGREK.slice(0, jumlah).map(([kiri, lebar, lama, ayun, n], i) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={kiri}
        src={`/tema/anggrek/kelopak-${n}.webp`}
        alt=""
        className={gaya.jatuh}
        style={{
          left: `${kiri}%`,
          width: `${lebar}cqi`,
          animationDuration: `${lama}s`,
          animationDelay: `${-((i * 5.3) % lama)}s`,
          "--ayun": `${ayun}cqi`,
        }}
      />
    ))}
  </div>
);

// Hati kecil yang naik dan menghilang, misalnya dari tombol suka
export const HatiNaik = ({ warna, className }) => (
  <div aria-hidden="true" className={`absolute ${className}`}>
    {[0, 1, 2, 3].map((i) => (
      <svg
        key={i}
        viewBox="0 0 24 24"
        fill={warna}
        className={gaya.hati}
        style={{
          animationDelay: `${i * 0.75}s`,
          "--ayun": `${[-4, 3, -2, 5][i]}cqi`,
        }}
      >
        <path d="M12 20C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.400 4 11 5 12 6.700 13 5 14.600 4 16.500 4 19 4 21 6 21 8.700c0 3.300-2 6.800-9 11.300z" />
      </svg>
    ))}
  </div>
);
