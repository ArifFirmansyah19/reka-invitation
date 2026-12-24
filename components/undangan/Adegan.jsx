import gaya from "./Adegan.module.css";

// Elemen lukisan yang bergerak di depan sampul: pohon, bunga, padang, bangau,
// kupu-kupu, dan sepasang burung di dahan. Saat pembukaan, tanaman depannya
// tersibak seolah kamera masuk ke lukisan. Susunannya di lib/lukisan.js.
const ASET = "/tema/lukis/adegan";
const RASIO_KUPU = 172 / 236;

// Alamat gambar yang perlu dimuat sebelum adegannya dimulai
export const asetAdegan = (a) =>
  [
    ...new Set((a.depan ?? []).map(([jenis]) => jenis)),
    a.bangau && "bangau",
    a.kupu && "kupu",
    a.dahan && "dahan",
  ]
    .filter(Boolean)
    .map((n) => `${ASET}/${n}.webp`);

function Gambar({ nama, className }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${ASET}/${nama}.webp`}
      alt=""
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}

// tinggi mulai, lebar, jeda, lama, naik di tengah jalan
const KAWANAN = [
  [30, 21, 0.9, 27, -5],
  [36, 14, 1.7, 29, -8],
  [24, 12, 2.2, 31, -3],
  [41, 9.5, 2.9, 30, -6],
  [20, 8, 3.4, 33, -4],
];
function Bangau({ jumlah, balik, geser = 0 }) {
  return KAWANAN.slice(0, jumlah).map(([atas, lebar, jeda, lama, naik], i) => (
    <span
      key={i}
      className={`${gaya.jalur} ${balik ? gaya.balik : ""}`}
      style={{ top: `${atas + geser}%` }}
    >
      <span
        className={gaya.terbang}
        style={{
          "--naik": `${naik}cqh`,
          animationDuration: `${lama}s`,
          animationDelay: `${jeda}s`,
        }}
      >
        <span
          className={gaya.kepak}
          style={{
            width: `${lebar}cqw`,
            animationDuration: `${0.82 + i * 0.07}s`,
            animationDelay: `${-i * 0.21}s`,
          }}
        />
      </span>
    </span>
  ));
}

// jenis: 0 merah muda, 1 kuning, 2 gading, 3 jingga, 4 mawar tua, 5 emas
function Kupu({ daftar }) {
  return daftar.map(([jenis, kiri, atas, lebar, putar], i) => {
    const sisi = (geser) => ({
      backgroundImage: `url("${ASET}/kupu.webp")`,
      backgroundSize: `${lebar * 6}cqw auto`,
      backgroundPosition: `${-(jenis * lebar + geser)}cqw 0`,
      animationDuration: `${0.3 + i * 0.05}s`,
    });
    return (
      <span
        key={i}
        className={gaya.kupu}
        style={{
          left: `${kiri}%`,
          top: `${atas}%`,
          width: `${lebar}cqw`,
          height: `${lebar * RASIO_KUPU}cqw`,
          "--dari": `${kiri > 50 ? 60 : -60}cqw`,
          "--belok": `${kiri > 50 ? -38 : 38}cqw`,
          "--putar": `${putar}deg`,
          animationDelay: `${2.1 + i * 0.7}s`,
        }}
      >
        <span
          className={gaya.melayang}
          style={{
            animationDuration: `${11 + i * 3}s`,
            animationDelay: `${-i * 4}s`,
          }}
        >
          <span className={gaya.badan}>
            <span className={gaya.sayap} style={sisi(0)} />
            <span className={gaya.sayap} style={sisi(lebar / 2)} />
          </span>
        </span>
      </span>
    );
  });
}

// jalan: pembukaannya diputar. Tanpa itu hanya elemen yang tinggal di
// sampulnya yang tampil, diam di tempat. langsung: bergerak tanpa pembukaan.
export default function Adegan({ isi, jalan, langsung }) {
  return (
    <div
      aria-hidden="true"
      className={`${gaya.adegan} ${jalan ? gaya.jalan : ""} ${langsung ? gaya.langsung : ""}`}
    >
      {jalan && isi.bangau && <Bangau {...isi.bangau} />}
      {isi.dahan && (
        <span className={gaya.dahan} style={{ top: `${isi.dahan}%` }}>
          <Gambar nama="dahan" className={gaya.goyang} />
        </span>
      )}
      {(isi.depan ?? []).map(
        ([jenis, sisi, tinggal]) =>
          ((jalan && !langsung) || tinggal) && (
            <span
              key={`${jenis}${sisi}`}
              className={`${gaya.sisi} ${gaya[jenis]} ${sisi === "kanan" ? gaya.balik : ""} ${tinggal ? gaya.tinggal : ""}`}
            >
              <span className={gaya.sibak}>
                <Gambar nama={jenis} className={gaya.goyang} />
              </span>
            </span>
          ),
      )}
      {isi.kupu && <Kupu daftar={isi.kupu} />}
    </div>
  );
}
