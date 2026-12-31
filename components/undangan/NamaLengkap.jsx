import { uraiGelar } from "@/lib/gelar";

// Makin panjang namanya, makin kecil hurufnya, supaya tetap satu sampai dua
// baris. Ukuran dasarnya ikut judul tema.
const skala = (n) => (n <= 18 ? 1 : n <= 25 ? 0.88 : n <= 33 ? 0.76 : 0.66);

const Gelar = ({ children, className }) => (
  <span
    className={`block font-sans text-[length:clamp(14px,0.42em,17px)] leading-snug font-semibold tracking-normal text-balance ${className}`}
  >
    {children}
  </span>
);

// Isi judul nama mempelai: namanya besar, gelarnya kecil di baris sendiri
export default function NamaLengkap({ nama: lengkap }) {
  const { depan, nama, belakang } = uraiGelar(lengkap);
  return (
    <>
      {depan && <Gelar className="mb-[0.3em]">{depan} </Gelar>}
      <span
        className="block text-balance wrap-break-word"
        style={{ fontSize: `max(17px, ${skala(nama.length)}em)` }}
      >
        {nama}
      </span>
      {belakang && (
        <Gelar className="mt-[0.5em]">
          <span className="sr-only">, </span>
          {belakang}
        </Gelar>
      )}
    </>
  );
}
