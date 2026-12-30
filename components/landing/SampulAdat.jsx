import { gambar, pas } from "./alatSampul";
import { Luruh, Napas, gaya } from "./GerakSampul";

// Sampul adat: foto pasangan, rangkaian bunga di pojok, rumah adat di bawah.
// Semua gambarnya ilustrasi buatan sendiri di public/tema/adat.

const Lukisan = ({ nama, className }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`/tema/adat/${nama}.webp`}
    alt=""
    loading="lazy"
    decoding="async"
    draggable={false}
    className={`pointer-events-none absolute max-w-none select-none ${className}`}
  />
);

const Pojok = ({ nama, lebar = "w-[54cqi]" }) => (
  <>
    <Lukisan nama={nama} className={`top-0 left-0 ${lebar} ${gaya.pojok}`} />
    <Lukisan
      nama={nama}
      className={`top-0 right-0 -scale-x-100 ${lebar} ${gaya.pojok}`}
    />
  </>
);

function Tulisan({ a, b, panjang, tanggal, huruf, maks, ruang, className }) {
  return (
    <div className={`absolute inset-x-[15cqi] text-center ${className}`}>
      <p className="text-[4.2cqi] font-semibold">The wedding of</p>
      <p
        className="mt-[1.5cqi] leading-[1.02]"
        style={{ ...pas(maks, ruang, panjang + 2), fontFamily: huruf }}
      >
        {a}
        <br />
        &amp; {b}
      </p>
      <p className="mt-[2cqi] text-[4.4cqi] font-semibold">{tanggal.panjang}</p>
    </div>
  );
}

// Bingkai foto Gonjong meruncing seperti atap rumah gadang
const RUNCING = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" preserveAspectRatio="none"><path d="M50 0C52 9 63 14 100 19V120H0V19C37 14 48 9 50 0z"/></svg>',
)}")`;
const runcing = {
  maskImage: RUNCING,
  WebkitMaskImage: RUNCING,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
};

const Songket = ({ id, warna }) => (
  <svg
    aria-hidden="true"
    className={`absolute inset-0 size-full opacity-25 [--o:.25] ${gaya.kerlip}`}
  >
    <defs>
      <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse">
        <g fill="none" stroke={warna}>
          <path d="M13 1l12 12-12 12L1 13z" />
          <path d="M13 8l5 5-5 5-5-5z" fill={warna} />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>
);

/* Minang: rumah gadang, songket marun */
function Gonjong({ foto, hidup, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[color:var(--w-4a0f17,#4A0F17)] text-[color:var(--w-f6e2b8,#F6E2B8)]">
      <Songket id="songket-minang" warna="var(--w-d9a94e,#D9A94E)" />
      <div className="absolute inset-x-0 top-0 h-[74cqi] bg-radial from-[color:var(--w-4a0f17,#4A0F17)] from-45% to-transparent to-75%" />
      <div
        className="absolute inset-x-[15cqi] top-[62.5cqi] h-[84cqi] bg-[color:var(--w-e2b65c,#E2B65C)]"
        style={runcing}
      />
      <div
        className="absolute inset-x-[16.6cqi] top-[65.5cqi] h-[82cqi] bg-cover bg-[position:50%_0%] overflow-hidden"
        style={{ ...gambar("bunga", foto), ...runcing }}
      >
        <Napas />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[62cqi] bg-linear-to-t from-[color:var(--w-4a0f17,#4A0F17)] from-40% to-transparent" />
      <Pojok nama="mawar" />
      <Lukisan
        nama="minang"
        className="bottom-[2cqi] -left-[3cqi] w-[106cqi]"
      />
      {hidup && (
        <Luruh
          warna={["var(--w-f6e2b8,#F6E2B8)", "var(--w-c8354a,#C8354A)"]}
          jumlah={6}
        />
      )}
      <Tulisan
        {...isi}
        huruf="var(--font-pinyon)"
        maks={15}
        ruang={138}
        className="top-[17cqi]"
      />
    </div>
  );
}

/* Toraja: fotonya memenuhi layar, tongkonan berdiri di depannya */
function Tongkonan({ foto, hidup, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[color:var(--w-efe3cf,#EFE3CF)] text-[color:var(--w-5a2114,#5A2114)]">
      <div
        className="absolute inset-x-0 top-[44cqi] bottom-0 bg-cover bg-[position:62%_30%] overflow-hidden"
        style={gambar("sunyi", foto)}
      >
        <Napas />
      </div>
      <div className="absolute inset-x-0 top-[43cqi] h-[34cqi] bg-linear-to-b from-[color:var(--w-efe3cf,#EFE3CF)] from-15% to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[80cqi] bg-linear-to-t from-[color:var(--w-3a1d14,#3A1D14)] from-25% to-transparent" />
      <Pojok nama="anggrek" />
      <Lukisan nama="toraja" className="bottom-[2cqi] left-[5cqi] w-[90cqi]" />
      {hidup && (
        <Luruh
          warna={["var(--w-e08a4a,#E08A4A)", "var(--w-fff3e0,#FFF3E0)"]}
          jumlah={6}
        />
      )}
      <Tulisan
        {...isi}
        huruf="var(--font-gilda)"
        maks={12.5}
        ruang={98}
        className="top-[17cqi]"
      />
    </div>
  );
}

/* Palembang: rumah limas, foto bulat dalam gelang emas */
function Limas({ foto, hidup, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[color:var(--w-131f45,#131F45)] text-[color:var(--w-f8dfa0,#F8DFA0)]">
      <Songket id="songket-limas" warna="var(--w-e3b04b,#E3B04B)" />
      <div className="absolute inset-x-0 top-0 h-[74cqi] bg-radial from-[color:var(--w-131f45,#131F45)] from-45% to-transparent to-75%" />
      <div
        className="absolute top-[65cqi] left-[15cqi] size-[70cqi] rounded-full border-[1.2cqi] border-[color:var(--w-e3b04b,#E3B04B)] bg-cover bg-[position:50%_55%] outline-[.5cqi] outline-offset-[1.4cqi] outline-[color:var(--w-e3b04b,#E3B04B)] overflow-hidden"
        style={gambar("kendari", foto)}
      >
        <Napas />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[58cqi] bg-linear-to-t from-[color:var(--w-131f45,#131F45)] from-45% to-transparent" />
      <Pojok nama="teratai" />
      <Lukisan
        nama="palembang"
        className="bottom-[2cqi] -left-[1cqi] w-[102cqi]"
      />
      {hidup && (
        <Luruh
          warna={["var(--w-f7a8bd,#F7A8BD)", "var(--w-f8dfa0,#F8DFA0)"]}
          jumlah={6}
        />
      )}
      <Tulisan
        {...isi}
        huruf="var(--font-cormorant)"
        maks={14.5}
        ruang={112}
        className="top-[16cqi]"
      />
    </div>
  );
}

/* Betawi: rumah kebaya, foto di bawah lisplang gigi balang */
function GigiBalang({ foto, hidup, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[color:var(--w-ffe08a,#FFE08A)] text-[color:var(--w-0f4a2a,#0F4A2A)]">
      <div className="absolute inset-x-[-20cqi] -bottom-[14cqi] h-[52cqi] rounded-[50%] bg-[color:var(--w-0f4a2a,#0F4A2A)]" />
      <div
        className="absolute inset-x-[13cqi] top-[62.5cqi] h-[78cqi] bg-white bg-cover bg-[position:50%_50%] ring-[1.4cqi] ring-[color:var(--w-0f7a43,#0F7A43)] overflow-hidden"
        style={gambar("kendari", foto)}
      >
        <Napas />
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 160 14"
        className="absolute inset-x-[10cqi] top-[60cqi] w-[80cqi]"
      >
        <path d="M0 0h160v5H0z" fill="var(--w-0f7a43,#0F7A43)" />
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 10} 5h10l-2 4-3 4-3-4z`}
            fill={i % 2 ? "var(--w-0f7a43,#0F7A43)" : "var(--w-ffc72e,#FFC72E)"}
          />
        ))}
      </svg>
      <Pojok nama="sepatu" />
      <Lukisan
        nama="betawi"
        className="bottom-[3cqi] -left-[2cqi] w-[104cqi]"
      />
      {hidup && (
        <Luruh
          warna={["var(--w-e2453c,#E2453C)", "var(--w-ffffff,#FFFFFF)"]}
          jumlah={6}
        />
      )}
      <Tulisan
        {...isi}
        huruf="var(--font-gloock)"
        maks={12.5}
        ruang={96}
        className="top-[17cqi]"
      />
    </div>
  );
}

export const SAMPUL_ADAT = {
  gonjong: Gonjong,
  tongkonan: Tongkonan,
  limas: Limas,
  gigibalang: GigiBalang,
};
