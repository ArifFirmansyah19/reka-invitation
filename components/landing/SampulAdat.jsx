import { gambar, pas } from "./alatSampul";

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
    <Lukisan nama={nama} className={`top-0 left-0 ${lebar}`} />
    <Lukisan nama={nama} className={`top-0 right-0 -scale-x-100 ${lebar}`} />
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
  <svg aria-hidden="true" className="absolute inset-0 size-full opacity-25">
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
function Gonjong({ foto, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[#4A0F17] text-[#F6E2B8]">
      <Songket id="songket-minang" warna="#D9A94E" />
      <div className="absolute inset-x-0 top-0 h-[74cqi] bg-radial from-[#4A0F17] from-45% to-transparent to-75%" />
      <div
        className="absolute inset-x-[15cqi] top-[62.5cqi] h-[84cqi] bg-[#E2B65C]"
        style={runcing}
      />
      <div
        className="absolute inset-x-[16.6cqi] top-[65.5cqi] h-[82cqi] bg-cover bg-[position:50%_0%]"
        style={{ ...gambar("bunga", foto), ...runcing }}
      />
      <div className="absolute inset-x-0 bottom-0 h-[62cqi] bg-linear-to-t from-[#4A0F17] from-40% to-transparent" />
      <Pojok nama="mawar" />
      <Lukisan
        nama="minang"
        className="bottom-[2cqi] -left-[3cqi] w-[106cqi]"
      />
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
function Tongkonan({ foto, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[#EFE3CF] text-[#5A2114]">
      <div
        className="absolute inset-x-0 top-[44cqi] bottom-0 bg-cover bg-[position:62%_30%]"
        style={gambar("sunyi", foto)}
      />
      <div className="absolute inset-x-0 top-[43cqi] h-[34cqi] bg-linear-to-b from-[#EFE3CF] from-15% to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[80cqi] bg-linear-to-t from-[#3A1D14] from-25% to-transparent" />
      <Pojok nama="anggrek" />
      <Lukisan nama="toraja" className="bottom-[2cqi] left-[5cqi] w-[90cqi]" />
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
function Limas({ foto, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[#131F45] text-[#F8DFA0]">
      <Songket id="songket-limas" warna="#E3B04B" />
      <div className="absolute inset-x-0 top-0 h-[74cqi] bg-radial from-[#131F45] from-45% to-transparent to-75%" />
      <div
        className="absolute top-[65cqi] left-[15cqi] size-[70cqi] rounded-full border-[1.2cqi] border-[#E3B04B] bg-cover bg-[position:50%_4%] outline-[.5cqi] outline-offset-[1.4cqi] outline-[#E3B04B]"
        style={gambar("kstudio", foto)}
      />
      <div className="absolute inset-x-0 bottom-0 h-[58cqi] bg-linear-to-t from-[#131F45] from-45% to-transparent" />
      <Pojok nama="teratai" />
      <Lukisan
        nama="palembang"
        className="bottom-[2cqi] -left-[1cqi] w-[102cqi]"
      />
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
function GigiBalang({ foto, ...isi }) {
  return (
    <div className="absolute inset-0 bg-[#FFE08A] text-[#0F4A2A]">
      <div className="absolute inset-x-[-20cqi] -bottom-[14cqi] h-[52cqi] rounded-[50%] bg-[#0F4A2A]" />
      <div
        className="absolute inset-x-[13cqi] top-[62.5cqi] h-[78cqi] bg-white bg-cover bg-[position:50%_0%] ring-[1.4cqi] ring-[#0F7A43]"
        style={gambar("kstudio", foto)}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 160 14"
        className="absolute inset-x-[10cqi] top-[60cqi] w-[80cqi]"
      >
        <path d="M0 0h160v5H0z" fill="#0F7A43" />
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 10} 5h10l-2 4-3 4-3-4z`}
            fill={i % 2 ? "#0F7A43" : "#FFC72E"}
          />
        ))}
      </svg>
      <Pojok nama="sepatu" />
      <Lukisan
        nama="betawi"
        className="bottom-[3cqi] -left-[2cqi] w-[104cqi]"
      />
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
