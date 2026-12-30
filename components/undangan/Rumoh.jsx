import GambarTema from "./GambarTema";
import gaya from "./Rumoh.module.css";

const ASET = "/tema/seulanga";
// malas: dimuat saat hampir terlihat, untuk sampul di katalog
const Gambar = ({ nama, alt = "", malas }) => (
  <GambarTema
    src={`${ASET}/${nama}`}
    alt={alt}
    loading={malas ? "lazy" : undefined}
  />
);

const SUDUT = [
  ["atas", ""],
  ["atas", gaya.kanan],
  ["bawah", gaya.bawah],
  ["bawah", `${gaya.kanan} ${gaya.bawah}`],
];

// letak diisi "bawah" kalau hanya dua sudut bawah yang dipakai
export function Sudut({ letak: hanya, malas }) {
  return SUDUT.filter(([letak]) => !hanya || letak === hanya).map(
    ([letak, kelas], i) => (
      <div key={i} aria-hidden="true" className={`${gaya.sudut} ${kelas}`}>
        <div>
          <Gambar malas={malas} nama={`${letak}-daun.webp`} />
          <Gambar malas={malas} nama={`${letak}-bunga.webp`} />
        </div>
      </div>
    ),
  );
}

// gambar, lebar, letak dari kiri, lama jatuh, sudah jatuh sejauh, ayunan, putaran
const JATUH = [
  ["daun", 4.6, 3, 15, 0.05, 6, 20],
  ["kelopak", 3.7, 40, 18, 0.62, -9, 130],
  ["mawar", 5, 77, 16, 0.3, 7, 60],
  ["bunga", 6.6, 15, 19, 0.82, -6, 200],
  ["kering", 4, 52, 14, 0.45, 10, 310],
  ["kelopak", 3.2, 89, 17, 0.12, -7, 250],
  ["mawar", 4, 28, 20, 0.92, 8, 95],
  ["daun", 4.2, 64, 16, 0.72, -10, 170],
];

export function Luruh({ jumlah = JATUH.length, lambat = 1 }) {
  return JATUH.slice(0, jumlah).map(
    ([nama, lebar, kiri, lama, sudah, ayun, putar], i) => (
      <span
        key={i}
        aria-hidden="true"
        className={gaya.jatuh}
        style={{
          left: `${kiri}%`,
          width: `min(${lebar}cqw, 32px)`,
          animationDuration: `${lama * lambat}s`,
          animationDelay: `${(-lama * lambat * sudah).toFixed(2)}s`,
          "--ayun": `${ayun}cqw`,
          "--putar": `${putar}deg`,
          "--guling": `${5 + (i % 3)}s`,
        }}
      >
        <Gambar nama={`${nama}.svg`} />
      </span>
    ),
  );
}

// Nama dua baris yang serong. mulai: detik saat cahayanya mulai menulis,
// kosong berarti namanya langsung terlihat.
export function NamaCahaya({ a, b, mulai, lama = 3 }) {
  const huruf = Math.max(a.length - 1, b.length);
  const lebar = Math.min(22.8, 82 / (0.42 * huruf + 1.15));
  const ditulis = mulai !== undefined;
  return (
    <span
      className={`${gaya.nama} ${ditulis ? gaya.ditulis : ""}`}
      style={{
        fontSize: `min(${lebar.toFixed(1)}cqw, var(--tinggi-nama, 11.6cqh))`,
      }}
    >
      {[a, b].map((nama, i) => {
        const isi = (
          <>
            {i === 1 && <small>&amp;</small>}
            {nama}
          </>
        );
        return (
          <span
            key={i}
            className={gaya.baris}
            style={
              ditulis
                ? {
                    "--lama": `${(lama * 0.6).toFixed(2)}s`,
                    "--awal": `${(mulai + i * lama * 0.42).toFixed(2)}s`,
                  }
                : undefined
            }
          >
            <span className={gaya.huruf}>{isi}</span>
            {ditulis && (
              <>
                <span aria-hidden="true" className={gaya.terang}>
                  {isi}
                </span>
                <span aria-hidden="true" className={gaya.titik} />
              </>
            )}
          </span>
        );
      })}
    </span>
  );
}

export function Bingkai({ foto, atas, label = "Foto pasangan" }) {
  return (
    <div className={gaya.bingkai} style={atas ? { top: atas } : undefined}>
      <div
        role="img"
        aria-label={label}
        className={gaya.foto}
        style={
          typeof foto === "string"
            ? { background: foto }
            : {
                backgroundImage: `url("${foto.url}")`,
                backgroundPosition: foto.posisi,
              }
        }
      />
      <Gambar nama="pintu.webp" />
    </div>
  );
}

// Rumoh Aceh dengan bunga di tepinya, mengisi kotak induknya. Kalau ada foto
// sendiri, fotonya tampil dalam bingkai menggantikan rumahnya.
export default function Rumoh({ tahap = "diam", foto, luruh, ref, children }) {
  const malas = tahap === "diam";
  return (
    <div ref={ref} className={gaya.layar} data-tahap={tahap}>
      <div className={gaya.dunia}>
        <div className={gaya.latar} />
        {foto ? (
          <Bingkai foto={foto} atas="5%" />
        ) : (
          <>
            <div className={gaya.pagar}>
              <Gambar malas={malas} nama="pagar.webp" />
            </div>
            <div className={gaya.cahaya} />
            <div className={gaya.rumah}>
              <Gambar malas={malas} nama="rumoh.webp" alt="Rumoh Aceh" />
            </div>
          </>
        )}
      </div>
      <div className={gaya.gelap} />
      <div className={gaya.depan}>
        <Sudut malas={malas} />
      </div>
      <div>
        <Luruh jumlah={luruh} />
      </div>
      <div className={gaya.teks}>{children}</div>
      <div aria-hidden="true" className={gaya.silau} />
    </div>
  );
}
