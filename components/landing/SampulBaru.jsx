import { gambar, pas } from "./alatSampul";
import { HatiNaik, Luruh, Napas, gaya } from "./GerakSampul";

// Sampul tema "Zaman now", Islami, Tanpa foto, dan Kartun. Suasananya mengikuti
// jenis aplikasi yang sudah akrab, tapi susunan, warna, dan gambarnya buatan
// sendiri. Jangan memakai logo, nama, atau warna khas aplikasi mana pun.

const akun = (a, b) =>
  `${a}.${b}`.toLowerCase().replace(/[^a-z0-9.]/g, "") || "kamiberdua";

const Garis = ({ d, className, isi = "none", tebal = 2 }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className={className}
    fill={isi}
    stroke="currentColor"
    strokeWidth={tebal}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);
const HATI =
  "M12 20C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.400 4 11 5 12 6.700 13 5 14.600 4 16.500 4 19 4 21 6 21 8.700c0 3.300-2 6.800-9 11.300z";
const BALON = "M4 5h16v11h-8l-5 4v-4H4z";
const PANAH = "M4 12h15M13 6l6 6-6 6";
const SIMPAN = "M6 4h12v16l-6-4.500L6 20z";

/* Daftar lagu: tiap lagu satu babak cerita */
const LAGU = [
  ["Kenalan", "3.12"],
  ["Jadian", "4.05"],
  ["Lamaran", "2.48"],
  ["Sah!", "∞"],
];
function Playlist({ a, b, tanggal, foto }) {
  return (
    <div className="absolute inset-0 bg-linear-to-b from-[color:var(--w-c2543c,#C2543C)] via-[color:var(--w-5b2438,#5B2438)] via-52% to-[color:var(--w-1e1020,#1E1020)] px-[8cqi] pt-[10cqi] text-[color:var(--w-fff1e4,#FFF1E4)]">
      <div
        className="relative mx-auto aspect-square w-[74cqi] bg-size-[128%] bg-[position:50%_8%] shadow-[0_4cqi_10cqi_rgb(0_0_0/0.4)] overflow-hidden"
        style={gambar("santai", foto)}
      >
        <Napas />
      </div>
      <div className="mt-[7cqi] flex items-end justify-between gap-[4cqi]">
        <div className="min-w-0">
          <p
            className="leading-[1.1] font-extrabold tracking-[-0.04em]"
            style={
              a.length + b.length > 15
                ? pas(8.4, 100, Math.max(a.length, b.length + 2))
                : pas(9.5, 108, a.length + b.length + 3)
            }
          >
            {a} {a.length + b.length > 15 && <br />}&amp; {b}
          </p>
          <p className="mt-[1.600cqi] text-[4cqi] leading-snug text-[color:var(--w-fff1e4,#FFF1E4)]/80">
            4 lagu menuju {tanggal.pendek}
          </p>
        </div>
        <span
          className={`grid size-[14cqi] shrink-0 place-items-center rounded-full bg-[color:var(--w-ffc58a,#FFC58A)] text-[color:var(--w-3a1420,#3A1420)] ${gaya.denyut}`}
        >
          <Garis d="M8 5v14l11-7z" isi="currentColor" className="size-[7cqi]" />
        </span>
      </div>
      <ol className="mt-[6cqi]">
        {LAGU.map(([judul, lama], i) => {
          const putar = i === LAGU.length - 1;
          return (
            <li
              key={judul}
              className={`flex items-center gap-[4cqi] py-[1.900cqi] text-[4.600cqi] ${putar ? "font-bold text-[color:var(--w-ffc58a,#FFC58A)]" : ""}`}
            >
              {putar ? (
                <span className="flex h-[4cqi] w-[4cqi] items-end gap-[0.700cqi]">
                  {[60, 100, 45].map((t, n) => (
                    <span
                      key={t}
                      className={`flex-1 bg-current ${gaya.irama}`}
                      style={{
                        height: `${t}%`,
                        animationDelay: `${n * -0.25}s`,
                      }}
                    />
                  ))}
                </span>
              ) : (
                <span className="w-[4cqi] text-[color:var(--w-fff1e4,#FFF1E4)]/60">
                  {i + 1}
                </span>
              )}
              <span className="flex-1">{judul}</span>
              <span className="text-[color:var(--w-fff1e4,#FFF1E4)]/60">
                {lama}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* Halaman tonton video */
function Tayang({ a, b, tanggal, foto }) {
  return (
    <div className="absolute inset-0 bg-[color:var(--w-f4f6fb,#F4F6FB)] text-[color:var(--w-12183a,#12183A)]">
      <div
        className="relative aspect-[16/11] overflow-hidden bg-cover bg-[position:50%_62%]"
        style={gambar("rimba", foto)}
      >
        <Napas />
        <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent to-45%" />
        <span
          className={`absolute top-1/2 left-1/2 grid size-[19cqi] -translate-1/2 place-items-center rounded-full bg-white/90 text-[color:var(--w-2a3bd8,#2A3BD8)] ${gaya.denyut}`}
        >
          <Garis d="M8 5v14l11-7z" isi="currentColor" className="size-[9cqi]" />
        </span>
        <p className="absolute bottom-[4cqi] left-[4cqi] text-[3.600cqi] font-semibold text-white">
          0.00 / selamanya
        </p>
        <div className="absolute inset-x-0 bottom-0 h-[1.200cqi] bg-white/40">
          <div
            className={`h-full w-[38%] bg-[color:var(--w-2a3bd8,#2A3BD8)] [--ke:2.4] ${gaya.maju}`}
          />
        </div>
      </div>
      <div className="px-[6cqi] pt-[6cqi]">
        <p
          className="leading-[1.180] font-extrabold tracking-[-0.03em]"
          style={pas(8.4, 175, a.length + b.length + 5)}
        >
          {a} &amp; {b}
          <br />
          akhirnya nikah
        </p>
        <p className="mt-[2.500cqi] text-[4cqi] text-[color:var(--w-12183a,#12183A)]/70">
          Tayang perdana {tanggal.pendek}
        </p>
        <div className="mt-[5cqi] flex gap-[2.200cqi] text-[3.900cqi] font-bold">
          <span className="rounded-full bg-[color:var(--w-2a3bd8,#2A3BD8)] px-[4.500cqi] py-[2.200cqi] text-white">
            Aku hadir
          </span>
          <span className="rounded-full bg-[color:var(--w-dde2f5,#DDE2F5)] px-[4.500cqi] py-[2.200cqi]">
            Kirim doa
          </span>
        </div>
        <div className="mt-[6cqi] border-t border-[color:var(--w-12183a,#12183A)]/15 pt-[4.500cqi] text-[4cqi] leading-snug">
          <p className="font-bold">248 komentar</p>
          {[
            [
              "var(--w-f2a65a,#F2A65A)",
              "Tante Mira",
              "Pemeran utamanya cakep semua.",
            ],
            [
              "var(--w-6cb8a6,#6CB8A6)",
              "Dimas",
              "Nonton langsung di lokasi, gas!",
            ],
            [
              "var(--w-c78bd9,#C78BD9)",
              "Lala",
              "Ditunggu episode selanjutnya.",
            ],
          ].map(([warna, nama, isi], i) => (
            <div
              key={nama}
              className={`mt-[3.500cqi] flex gap-[3cqi] ${gaya.sapa}`}
              style={{ "--i": i }}
            >
              <span
                className="size-[8.500cqi] shrink-0 rounded-full"
                style={{ background: warna }}
              />
              <p>
                <strong className="block text-[3.600cqi]">{nama}</strong>
                {isi}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Obrolan grup keluarga */
const Balon = ({ saya, nama, warna, urut, children, className = "" }) => (
  <div
    style={{ "--i": urut }}
    className={`${gaya.sapa} w-fit max-w-[76%] rounded-[3.500cqi] px-[3.800cqi] py-[2.500cqi] text-[4.300cqi] leading-[1.350] ${
      saya
        ? "ml-auto rounded-br-[0.500cqi] bg-[color:var(--w-5a3fc0,#5A3FC0)] text-white"
        : "rounded-bl-[0.500cqi] bg-white"
    } ${className}`}
  >
    {nama && (
      <strong className="block text-[3.500cqi]" style={{ color: warna }}>
        {nama}
      </strong>
    )}
    {children}
  </div>
);
function Obrolan({ a, b, tanggal, foto, hidup }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-[color:var(--w-f9d9c6,#F9D9C6)] text-[color:var(--w-2a1c3d,#2A1C3D)]">
      <div className="flex items-center gap-[3cqi] bg-[color:var(--w-3b2a7e,#3B2A7E)] px-[5cqi] pt-[8cqi] pb-[4cqi] text-white">
        <span
          className="size-[13cqi] shrink-0 rounded-full bg-size-[230%] bg-[position:46%_8%]"
          style={gambar("santai", foto)}
        />
        <div className="min-w-0 leading-tight">
          <p
            className="font-bold whitespace-nowrap"
            style={pas(5.6, 112, a.length + b.length + 11)}
          >
            Nikahan {a} &amp; {b}
          </p>
          <p className="mt-[0.800cqi] text-[3.500cqi] text-white/75">
            Mama, Papa, Om Hendra, kamu
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-[2.600cqi] px-[4.500cqi] pt-[4.500cqi]">
        <p className="mx-auto rounded-full bg-[color:var(--w-3b2a7e,#3B2A7E)]/12 px-[4cqi] py-[1.300cqi] text-[3.500cqi] font-semibold">
          {a} menambahkan kamu
        </p>
        <Balon urut={0} nama={a} warna="var(--w-c2415f,#C2415F)">
          Halo semuanya, kami mau kasih kabar.
        </Balon>
        <Balon
          urut={1}
          nama={b}
          warna="var(--w-23766a,#23766A)"
          className="p-[1.500cqi]!"
        >
          <span
            className="mt-[1cqi] block h-[34cqi] w-[56cqi] rounded-[2.200cqi] bg-size-[115%] bg-[position:50%_12%]"
            style={gambar("santai", foto)}
          />
          <span className="block px-[2cqi] pt-[2cqi] pb-[1cqi]">
            {tanggal.pendek}, kami menikah!
          </span>
        </Balon>
        <Balon urut={2} nama="Om Hendra" warna="var(--w-a65a12,#A65A12)">
          Alhamdulillah, akhirnya!
        </Balon>
        <div className="relative">
          <Balon saya urut={3}>
            Aku pasti datang
          </Balon>
          {hidup && (
            <HatiNaik
              warna="var(--w-e5485d,#E5485D)"
              className="top-0 right-[6cqi] size-[7cqi]"
            />
          )}
        </div>
      </div>
      <div className="m-[4cqi] flex items-center gap-[2.500cqi]">
        <span className="flex-1 rounded-full bg-white px-[4.500cqi] py-[3cqi] text-[4cqi] text-[color:var(--w-2a1c3d,#2A1C3D)]/60">
          Balas undangan
        </span>
        <span
          className={`grid size-[12cqi] place-items-center rounded-full bg-[color:var(--w-5a3fc0,#5A3FC0)] text-white ${gaya.denyut}`}
        >
          <Garis d={PANAH} className="size-[6cqi]" tebal={2.5} />
        </span>
      </div>
    </div>
  );
}

/* Satu unggahan foto di linimasa */
function Linimasa({ a, b, tanggal, foto, hidup }) {
  const nama = akun(a, b);
  return (
    <div className="absolute inset-0 bg-white text-[color:var(--w-1d1b16,#1D1B16)]">
      <div className="flex justify-between px-[5cqi] pt-[6cqi] pb-[3cqi] text-center text-[3.500cqi] font-semibold">
        {["Akad", "Resepsi", "Lokasi", "Cerita"].map((s, i) => (
          <span key={s} className={gaya.sapa} style={{ "--i": i }}>
            <span className="mb-[1.200cqi] grid size-[17cqi] place-items-center rounded-full border-[0.900cqi] border-[color:var(--w-0f8a7a,#0F8A7A)]">
              <span
                className="size-[13.600cqi] rounded-full bg-cover"
                style={{
                  background: [
                    "var(--w-f6c445,#F6C445)",
                    "var(--w-f08a5d,#F08A5D)",
                    "var(--w-7fb7be,#7FB7BE)",
                    "var(--w-d7c4a3,#D7C4A3)",
                  ][i],
                }}
              />
            </span>
            {s}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-[2.500cqi] border-t border-black/10 px-[5cqi] py-[3cqi] text-[4.200cqi] font-bold">
        <span className="grid size-[8.500cqi] place-items-center rounded-full bg-[color:var(--w-0f8a7a,#0F8A7A)] text-[3.600cqi] text-white">
          {a[0]}
          {b[0]}
        </span>
        <span className="truncate">{nama}</span>
      </div>
      <div
        className="relative aspect-square bg-cover bg-[position:55%_30%] overflow-hidden"
        style={gambar("sunyi", foto)}
      >
        <Napas />
      </div>
      <div className="px-[5cqi] pt-[3.800cqi] text-[4.200cqi] leading-[1.400]">
        <div className="relative mb-[2.500cqi] flex gap-[4cqi]">
          {hidup && (
            <HatiNaik
              warna="var(--w-0f8a7a,#0F8A7A)"
              className="top-0 left-0 size-[7cqi]"
            />
          )}
          <Garis
            d={HATI}
            isi="var(--w-0f8a7a,#0F8A7A)"
            className={`size-[7.500cqi] text-[color:var(--w-0f8a7a,#0F8A7A)] ${gaya.detak}`}
          />
          <Garis d={BALON} className="size-[7.500cqi]" />
          <Garis d={PANAH} className="size-[7.500cqi]" />
          <Garis d={SIMPAN} className="ml-auto size-[7.500cqi]" />
        </div>
        <p className="font-bold">Disukai Mama dan 248 lainnya</p>
        <p>
          <strong>{nama}</strong> Sah! Ditunggu kehadirannya, {tanggal.pendek}.
        </p>
      </div>
    </div>
  );
}

/* Video pendek satu layar */
function Gulir({ a, b, tanggal, foto, hidup }) {
  return (
    <div className="absolute inset-0 text-white">
      <div
        className="absolute inset-0 bg-size-[auto_112%] bg-[position:46%_6%] overflow-hidden"
        style={gambar("santai", foto)}
      >
        <Napas />
      </div>
      <div className="absolute inset-0 bg-linear-to-t from-[color:var(--w-1b0f2b,#1B0F2B)] from-8% via-[color:var(--w-1b0f2b,#1B0F2B)]/35 via-38% to-transparent to-60%" />
      <p className="absolute inset-x-0 top-[8cqi] flex justify-center gap-[6cqi] text-[4.400cqi] font-bold [text-shadow:0_0_2cqi_rgb(0_0_0/0.5)]">
        <span className="opacity-75">Teman</span>
        <span className="border-b-[0.900cqi] border-[color:var(--w-ffd23f,#FFD23F)] pb-[1cqi]">
          Nikahan
        </span>
        <span className="opacity-75">Keluarga</span>
      </p>
      <div className="absolute right-[4cqi] bottom-[27cqi] grid gap-[5cqi] text-center text-[3.500cqi] font-bold">
        {[
          [HATI, "12 rb", "var(--w-ffd23f,#FFD23F)"],
          [BALON, "248"],
          [SIMPAN, "Catat"],
        ].map(([d, n, isi]) => (
          <span key={n} className="relative">
            {hidup && d === HATI && (
              <HatiNaik
                warna="var(--w-ffd23f,#FFD23F)"
                className="top-0 left-1/2 size-[8cqi] -translate-x-1/2"
              />
            )}
            <Garis
              d={d}
              isi={isi ?? "currentColor"}
              className={`mx-auto size-[11cqi] ${d === HATI ? gaya.detak : ""}`}
              tebal={0}
            />
            {n}
          </span>
        ))}
      </div>
      <div className="absolute right-[21cqi] bottom-[8cqi] left-[6cqi]">
        <p
          className="leading-[1.050] font-extrabold tracking-[-0.04em]"
          style={pas(11.5, 82, Math.max(a.length, b.length) + 2)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
        <p className="mt-[2.500cqi] text-[4.200cqi] leading-snug">
          Tunggu sampai akhir, soalnya kami sah. {tanggal.pendek}
        </p>
        <p className="mt-[1.500cqi] text-[4.200cqi] font-bold text-[color:var(--w-ffd23f,#FFD23F)]">
          #AkhirnyaSah
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[1.200cqi] bg-white/30">
        <div
          className={`h-full w-[72%] bg-[color:var(--w-ffd23f,#FFD23F)] ${gaya.maju}`}
        />
      </div>
    </div>
  );
}

/* Poster film yang segera tayang */
function Layar({ a, b, panjang, tanggal, foto }) {
  return (
    <div className="absolute inset-0 text-center text-[color:var(--w-f6e9d2,#F6E9D2)]">
      <div
        className="absolute inset-0 bg-size-[auto_104%] bg-[position:58%_0%] contrast-[1.150] saturate-[0.650] brightness-[0.850] overflow-hidden"
        style={gambar("sunyi", foto)}
      >
        <Napas />
      </div>
      <div
        className={`absolute inset-0 bg-[color:var(--w-c4622d,#C4622D)] mix-blend-soft-light ${gaya.proyektor}`}
      />
      <div className="absolute inset-0 bg-linear-to-t from-[color:var(--w-0b1c24,#0B1C24)] from-34% via-[color:var(--w-0b1c24,#0B1C24)]/55 via-56% to-[color:var(--w-0b1c24,#0B1C24)]/25" />
      <p className="absolute inset-x-0 top-[8cqi] text-[4.200cqi] font-semibold [text-shadow:0_0_2cqi_rgb(0_0_0/0.6)]">
        Dua orang. Satu pelaminan.
      </p>
      <div className="absolute inset-x-[6cqi] bottom-[9cqi]">
        <p
          className="font-[family-name:var(--font-anton)] leading-[1.080] tracking-[0.02em] uppercase"
          style={pas(25, 150, panjang + 1.5)}
        >
          {a}
          <br />
          <span
            className={`inline-block text-[color:var(--w-f0853f,#F0853F)] ${gaya.denyut}`}
          >
            &amp;
          </span>{" "}
          {b}
        </p>
        <p className="mt-[3.500cqi] text-[3.100cqi] leading-[1.500] text-[color:var(--w-f6e9d2,#F6E9D2)]/75">
          Disutradarai takdir, diproduseri Mama dan Papa, dengan bintang tamu
          kamu dan keluarga
        </p>
        <p className="mt-[4cqi] border-y border-[color:var(--w-f6e9d2,#F6E9D2)]/40 py-[2.500cqi] text-[5cqi] font-extrabold">
          Segera tayang, {tanggal.pendek}
        </p>
      </div>
    </div>
  );
}

/* Set studio foto: kertas latar digantung di antara dua lampu */
const Lampu = ({ className }) => (
  <svg aria-hidden="true" viewBox="0 0 60 190" className={className}>
    <path
      d="M34 62v96M34 128l-20 46M34 128l20 46"
      stroke="var(--w-14181c,#14181C)"
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
    <g transform="rotate(14 34 40)">
      <path d="M8 6h42l-6 58H16z" fill="var(--w-14181c,#14181C)" />
      <path d="M50 4l8 4v56l-14 2z" fill="var(--w-fff6dc,#FFF6DC)" />
    </g>
  </svg>
);
function Studio({ a, b, tanggal, foto, hidup }) {
  return (
    <div className="absolute inset-0 bg-[color:var(--w-8fa39a,#8FA39A)] text-[color:var(--w-1c2320,#1C2320)]">
      <div className="absolute inset-x-0 bottom-0 h-[46cqi] bg-[color:var(--w-77897f,#77897F)]" />
      <div className="absolute inset-x-[4cqi] top-[9cqi] h-[4.500cqi] rounded-full bg-[color:var(--w-1c2320,#1C2320)]" />
      <div className="absolute inset-x-[9cqi] top-[11cqi] h-[143cqi] bg-[color:var(--w-f3ede2,#F3EDE2)] shadow-[0_3cqi_8cqi_rgb(0_0_0/0.25)]">
        <div
          className="relative h-[96cqi] bg-size-[auto_112%] bg-[position:46%_4%] overflow-hidden"
          style={gambar("santai", foto)}
        >
          <Napas />
        </div>
        <div className="px-[4cqi] pt-[6cqi] text-center">
          <p
            className="font-[family-name:var(--font-gloock)] leading-none whitespace-nowrap"
            style={pas(9, 92, a.length + b.length + 3)}
          >
            {a} &amp; {b}
          </p>
          <p className="mt-[3.500cqi] text-[4.400cqi] font-semibold">
            Sesi foto terakhir sebelum sah
          </p>
          <p className="mt-[1cqi] text-[4.400cqi]">{tanggal.pendek}</p>
        </div>
      </div>
      <div className="absolute inset-x-[5cqi] top-[153cqi] h-[9cqi] rounded-b-[3cqi] bg-[color:var(--w-e2d9c9,#E2D9C9)]" />
      <Lampu className="absolute bottom-[3cqi] -left-[6cqi] h-[92cqi]" />
      <Lampu className="absolute -right-[6cqi] bottom-[3cqi] h-[92cqi] -scale-x-100" />
      {hidup && <span aria-hidden="true" className={gaya.kilat} />}
    </div>
  );
}

/* Mihrab dengan pola bintang delapan, tanpa foto */
function Mihrab({ a, b, panjang, tanggal }) {
  const LENGKUNG = "M34 286V128c0-34 20-50 56-86 36 36 56 52 56 86v158z";
  return (
    <div className="absolute inset-0 bg-[color:var(--w-0d3b3e,#0D3B3E)] text-center text-[color:var(--w-f5e9cb,#F5E9CB)]">
      <svg
        aria-hidden="true"
        viewBox="0 0 180 320"
        className="absolute inset-0 size-full"
      >
        <defs>
          <pattern
            id="bintang-delapan"
            width="30"
            height="30"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="var(--w-d9b36a,#D9B36A)"
              strokeWidth=".7"
              opacity=".55"
            >
              <path d="M8 8h14v14H8z" />
              <path d="M15 5l10 10-10 10L5 15z" />
              <path d="M15 5V0M15 25v5M5 15H0M25 15h5M8 8L0 0M22 8l8-8M8 22l-8 8M22 22l8 8" />
            </g>
          </pattern>
          <linearGradient id="langit-mihrab" x2="0" y2="1">
            <stop stopColor="var(--w-092a33,#092A33)" />
            <stop offset="1" stopColor="var(--w-17606a,#17606A)" />
          </linearGradient>
        </defs>
        <rect
          width="180"
          height="320"
          fill="url(#bintang-delapan)"
          className={gaya.kerlip}
        />
        <path
          d={LENGKUNG}
          fill="var(--w-d9b36a,#D9B36A)"
          transform="translate(-9 -14.500) scale(1.100)"
        />
        <path
          d={LENGKUNG}
          fill="var(--w-0d3b3e,#0D3B3E)"
          transform="translate(-6.300 -10) scale(1.070)"
        />
        <path d={LENGKUNG} fill="url(#langit-mihrab)" />
        <path
          d="M22 300h136v6H22zM14 308h152v7H14z"
          fill="var(--w-d9b36a,#D9B36A)"
        />
        {[
          [90, 44, 30, 1],
          [58, 88, 14, 0.62],
          [122, 88, 14, 0.62],
        ].map(([x, y, rantai, s], i) => (
          // Berayun dari pangkal rantainya
          <g key={x} transform={`translate(${x} ${y})`}>
            <g
              className={gaya.gantung}
              style={{
                transformOrigin: "0 0",
                animationDelay: `${i * -1.3}s`,
                "--sudut": i ? "9deg" : "6deg",
              }}
            >
              <path
                d={`M0 0v${rantai}`}
                stroke="var(--w-d9b36a,#D9B36A)"
                strokeWidth=".8"
              />
              <g transform={`translate(0 ${rantai}) scale(${s})`}>
                <circle
                  cy="15"
                  r="20"
                  fill="var(--w-ffdf9a,#FFDf9A)"
                  opacity=".18"
                  className={gaya.mekar}
                  style={{ transformOrigin: "0 15px" }}
                />
                <path
                  d="M-6 3h12l5 8-4 15H-7l-4-15z"
                  fill="var(--w-ffe6a8,#FFE6A8)"
                />
                <path
                  d="M-6 3h12l5 8-4 15H-7l-4-15zM0 3v23M-11 11h22M-4-1h8l2 4H-6zM-4 26h8l-4 6z"
                  fill="none"
                  stroke="var(--w-b98a3c,#B98A3C)"
                  strokeWidth="1.300"
                />
              </g>
            </g>
          </g>
        ))}
      </svg>
      <div className="absolute inset-x-[22cqi] top-[76cqi]">
        <p
          lang="ar"
          dir="rtl"
          className="font-[family-name:var(--font-arab)] text-[6.300cqi] leading-[1.800] whitespace-nowrap"
        >
          بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
        </p>
        <p className="mt-[2cqi] text-[4cqi]">Walimatul &rsquo;Urs</p>
        <p
          className="mt-[4cqi] font-[family-name:var(--font-gilda)] leading-[1.150] text-[color:var(--w-ffe6a8,#FFE6A8)]"
          style={pas(14, 88, panjang + 1.5)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
        <p className="mt-[5cqi] text-[4.300cqi] font-semibold">
          {tanggal.pendek}
        </p>
      </div>
    </div>
  );
}

/* Hanya huruf: dua inisial besar yang saling mengunci */
function DuaHuruf({ a, b, tanggal }) {
  return (
    <div className="absolute inset-0 bg-[color:var(--w-f7c6cf,#F7C6CF)] text-[color:var(--w-1d2c9b,#1D2C9B)]">
      <p
        aria-hidden="true"
        className="font-[family-name:var(--font-gloock)] leading-none"
      >
        <span
          className={`absolute -top-[9cqi] left-[4cqi] text-[92cqi] ${gaya.dekatKiri}`}
        >
          {a[0]}
        </span>
        <span
          className={`absolute right-[7cqi] bottom-[22cqi] text-[92cqi] text-[color:var(--w-d9203e,#D9203E)] mix-blend-multiply ${gaya.dekatKanan}`}
        >
          {b[0]}
        </span>
      </p>
      <p className="absolute inset-x-[7cqi] bottom-[8cqi] flex items-end justify-between gap-[3cqi] leading-tight font-bold">
        <span style={pas(6.2, 78, a.length + b.length + 3)}>
          {a} &amp; {b}
        </span>
        <span className="shrink-0 text-[4.300cqi]">{tanggal.pendek}</span>
      </p>
    </div>
  );
}

/* Kartun: pengantin boncengan pulang dari akad */
function Boncengan({ a, b, tanggal }) {
  return (
    <div className="absolute inset-0 text-center text-[color:var(--w-15325b,#15325B)]">
      <svg
        aria-hidden="true"
        viewBox="0 0 180 320"
        className="absolute inset-0 size-full"
      >
        <rect width="180" height="320" fill="var(--w-8ed6f2,#8ED6F2)" />
        <circle cx="142" cy="150" r="21" fill="var(--w-ffd84d,#FFD84D)" />
        <g fill="#fff" className={gaya.awan}>
          <path d="M14 152c0-7 9-9 12-4 3-8 17-7 17 2 7-1 9 8 2 8H18c-4 0-6-3-4-6z" />
          <path d="M92 134c0-5 7-7 9-3 3-6 13-5 13 2 5-1 7 6 1 6H95c-3 0-4-2-3-5z" />
        </g>
        <path
          d="M0 214c30-34 62-36 96-10 26-22 56-26 84-6v122H0z"
          fill="var(--w-7ccb7e,#7CCB7E)"
        />
        <path
          d="M0 242c44-22 92-20 180-6v84H0z"
          fill="var(--w-54ae68,#54AE68)"
        />
        {[
          [20, 206, "var(--w-f7705c,#F7705C)", "var(--w-fff3dc,#FFF3DC)"],
          [150, 205, "var(--w-6a5acd,#6A5ACD)", "var(--w-ffe1ea,#FFE1EA)"],
        ].map(([x, y, atap, dinding]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M-10 0h20v17h-20z" fill={dinding} />
            <path d="M-14 1L0-12 14 1z" fill={atap} />
            <path d="M-3 7h6v10h-6z" fill="var(--w-7a4a32,#7A4A32)" />
          </g>
        ))}
        <path d="M0 266h180v34H0z" fill="var(--w-59607a,#59607A)" />
        <path
          d="M6 283h22M46 283h22M86 283h22M126 283h22M166 283h22M206 283h22"
          stroke="var(--w-ffe9a8,#FFE9A8)"
          strokeWidth="3"
          className={gaya.aspal}
        />
        <path d="M0 300h180v20H0z" fill="var(--w-3f9458,#3F9458)" />
        <g transform="translate(98 246) scale(1.180)">
          <g className={gaya.laju}>
            <g
              stroke="var(--w-6b7288,#6B7288)"
              strokeWidth="1"
              fill="var(--w-d9dee8,#D9DEE8)"
              className={gaya.kibar}
            >
              <path d="M-40 18L-60 27M-40 18L-68 22" />
              <rect x="-66" y="24" width="7" height="8" rx="1.500" />
              <rect x="-75" y="18" width="7" height="8" rx="1.500" />
            </g>
            <path
              d="M-42-52c-14 2-18 14-30 12 4 6 2 12-6 14 14 4 28 0 34-12z"
              fill="#fff"
              opacity=".9"
              className={gaya.kibar}
            />
            {[-28, 32].map((x) => (
              <g key={x} transform={`translate(${x} 24)`}>
                <circle r="12" fill="var(--w-2a2c3d,#2A2C3D)" />
                <g className={gaya.roda}>
                  <circle r="5.500" fill="var(--w-e6e9f2,#E6E9F2)" />
                  <path
                    d="M-5 0H5M0-5V5"
                    stroke="var(--w-8a90a5,#8A90A5)"
                    strokeWidth="1.600"
                  />
                </g>
              </g>
            ))}
            <path
              d="M-44 20c-3-18 12-25 30-22l8 18h18l9-34c1-5 5-7 9-5l2 5-5 2 13 34c-3 4-7 3-9 0-5-4-11-3-14 4h-34c-4-9-20-10-27-2z"
              fill="var(--w-ff7a45,#FF7A45)"
            />
            <path
              d="M27-20l-9-6"
              stroke="var(--w-2a2c3d,#2A2C3D)"
              strokeWidth="3"
            />
            <circle cx="31" cy="-19" r="4" fill="var(--w-fff3b8,#FFF3B8)" />
            <rect
              x="-38"
              y="-7"
              width="32"
              height="6"
              rx="3"
              fill="var(--w-5a3326,#5A3326)"
            />
            {/* Mempelai wanita */}
            <path
              d="M-44-32c-3 14-7 34-1 42 8 4 18 2 22-2l1-40z"
              fill="var(--w-ff9dbc,#FF9DBC)"
            />
            <circle cx="-33" cy="-46" r="15" fill="var(--w-fff0f5,#FFF0F5)" />
            <path
              d="M-47-42c-2 12 4 18 14 18s15-6 13-16z"
              fill="var(--w-fff0f5,#FFF0F5)"
            />
            <ellipse
              cx="-30"
              cy="-46"
              rx="9.500"
              ry="10"
              fill="var(--w-f3c49d,#F3C49D)"
            />
            <g fill="var(--w-e8416f,#E8416F)">
              <circle cx="-41" cy="-58" r="3" />
              <circle cx="-34" cy="-61" r="3.400" />
              <circle cx="-27" cy="-60" r="3" />
            </g>
            {/* Mempelai pria */}
            <path
              d="M-8-4L10 0l2 16"
              stroke="var(--w-22345c,#22345C)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <rect
              x="-19"
              y="-35"
              width="19"
              height="34"
              rx="8"
              fill="var(--w-2f55b0,#2F55B0)"
            />
            <path
              d="M-8-27l25 2"
              stroke="var(--w-2f55b0,#2F55B0)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx="19" cy="-25" r="3.500" fill="var(--w-e9b48a,#E9B48A)" />
            <circle cx="-7" cy="-49" r="13" fill="var(--w-e9b48a,#E9B48A)" />
            <path
              d="M-20-53l2-12c7-4 17-3 21 1l3 11z"
              fill="var(--w-22242f,#22242F)"
            />
            <path
              d="M-32-27l20 6"
              stroke="var(--w-ff9dbc,#FF9DBC)"
              strokeWidth="6.500"
              strokeLinecap="round"
            />
            <circle
              cx="-11"
              cy="-20.500"
              r="3.200"
              fill="var(--w-f3c49d,#F3C49D)"
            />
            <g fill="var(--w-22242f,#22242F)">
              <circle cx="-4" cy="-47" r="1.500" />
              <circle cx="3" cy="-47" r="1.500" />
              <circle cx="-30" cy="-46" r="1.400" />
              <circle cx="-24" cy="-46" r="1.400" />
            </g>
            <g
              fill="none"
              stroke="var(--w-22242f,#22242F)"
              strokeWidth="1.400"
              strokeLinecap="round"
            >
              <path d="M-4-42q3.500 4 7 0M-30-41q3 3.500 6 0" />
            </g>
            <g fill="var(--w-f2836b,#F2836B)" opacity=".6">
              <circle cx="-8" cy="-43" r="2" />
              <circle cx="-34" cy="-42" r="1.900" />
            </g>
          </g>
        </g>
      </svg>
      <div className="absolute inset-x-[6cqi] top-[12cqi]">
        <p
          className="font-[family-name:var(--font-unbounded)] leading-[1.120] font-bold tracking-[-0.04em]"
          style={pas(13, 96, Math.max(a.length, b.length) + 2)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
        <p className="mt-[3.500cqi] text-[4.700cqi] font-bold">
          Berangkat {tanggal.pendek}
        </p>
      </div>
    </div>
  );
}

export const SAMPUL_BARU = {
  playlist: Playlist,
  tayang: Tayang,
  obrolan: Obrolan,
  linimasa: Linimasa,
  gulir: Gulir,
  layar: Layar,
  studio: Studio,
  mihrab: Mihrab,
  duahuruf: DuaHuruf,
  boncengan: Boncengan,
};
