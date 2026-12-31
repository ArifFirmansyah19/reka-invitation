// Pilihan warna untuk tiap tema. Pasangan cukup memilih, sisanya dihitung:
// rona warna utama temanya diputar, sedangkan terang dan pekatnya tetap, jadi
// tulisan tetap terbaca dan warnanya tetap satu keluarga. Hitungannya memakai
// OKLCH, ruang warna yang mengikuti mata manusia.
import { WARNA_DESAIN } from "./warnaDesain";

export const WARNA_ASLI = "asli";
const RONA = [
  ["marun", "Marun", 14],
  ["terakota", "Terakota", 42],
  ["zaitun", "Zaitun", 112],
  ["hijau", "Hijau", 152],
  ["toska", "Toska", 198],
  ["biru", "Biru", 258],
  ["ungu", "Ungu", 305],
  ["plum", "Plum", 345],
];
const BANYAK = 4;
// Di bawah ini mata melihatnya sebagai hitam, abu-abu, atau putih
const NETRAL = 0.028;

const linier = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const layar = (v) =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;

export function keOklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) =>
    linier(parseInt(hex.slice(i, i + 2), 16) / 255),
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const c = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    C: Math.hypot(a, c),
    H: ((Math.atan2(c, a) * 180) / Math.PI + 360) % 360,
  };
}

function keRgb({ L, C, H }) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

// Yang terlalu pekat untuk layar diturunkan sedikit demi sedikit
export function keHex(warna) {
  let { C } = warna;
  let rgb = keRgb(warna);
  while (C > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    C -= 0.004;
    rgb = keRgb({ ...warna, C: Math.max(0, C) });
  }
  return `#${rgb
    .map((v) =>
      Math.round(255 * layar(Math.min(1, Math.max(0, v))))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const jarak = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// Yang paling terasa di mata. Tema berlatar hitam putih memakai aksennya.
function warnaUtama(tema) {
  const gelap = keOklch(tema.gelap);
  if (gelap.C >= NETRAL) return gelap;
  const aksen = keOklch(tema.aksen);
  return aksen.C > 0.1 ? aksen : { ...gelap, netral: true };
}

function pengubah(tema, rona) {
  const utama = warnaUtama(tema);
  const putar = rona - utama.H;
  return (hex) => {
    const w = keOklch(hex);
    // Tema hitam putih diberi warna: tipis di bagian terang, pekat di gelap
    if (utama.netral) {
      if (w.L > 0.975 || w.C >= 0.06) return hex;
      return keHex(
        w.L > 0.5
          ? { L: w.L - 0.015, C: 0.034, H: rona }
          : { L: w.L + 0.05, C: 0.06, H: rona },
      );
    }
    if (w.C < NETRAL) return hex;
    // Emas dan krem cocok dengan warna utama apa pun, jadi tidak ikut diputar
    const emas = w.H > 58 && w.H < 108 && w.L > 0.62 && w.C < 0.166;
    if (emas && jarak(w.H, utama.H) > 25) return hex;
    return keHex({ ...w, H: (w.H + putar + 360) % 360 });
  };
}

// Nama sehari-hari satu warna: [batas atas rona, nama]
const NAMA_GELAP = [
  [28, "marun"],
  [80, "cokelat"],
  [125, "zaitun"],
  [180, "hijau tua"],
  [215, "toska"],
  [280, "biru tua"],
  [330, "ungu"],
  [355, "plum"],
  [360, "marun"],
];
const NAMA_TERANG = [
  [30, "merah muda"],
  [72, "persik"],
  [100, "krem"],
  [125, "hijau pupus"],
  [180, "hijau mint"],
  [215, "toska muda"],
  [275, "biru muda"],
  [320, "lila"],
  [360, "merah muda"],
];
export function namaWarna(hex) {
  const { L, C, H } = keOklch(hex);
  const cari = (daftar) => daftar.find(([batas]) => H <= batas)[1];
  if (L < 0.5) {
    if (C < 0.028 && !(C > 0.015 && L > 0.2))
      return L < 0.3 ? "hitam" : "abu tua";
    return cari(NAMA_GELAP);
  }
  if (C < 0.004 && L > 0.97) return "putih";
  if (C < 0.024 && H > 40 && H < 110) return "putih tulang";
  if (C < 0.012) return "perak";
  if (C >= 0.13 && L < 0.8 && H > 30 && H <= 72) return "oranye";
  if (C >= 0.075 && H > 72 && H <= 100)
    return C >= 0.15 ? "kuning" : L < 0.9 ? "emas" : "kuning muda";
  return cari(NAMA_TERANG);
}

// Empat warna lain yang paling jauh dari warna aslinya, supaya jelas bedanya
export function pilihanWarna(tema) {
  const utama = warnaUtama(tema);
  const calon = RONA.filter(
    ([, , h]) => utama.netral || jarak(h, utama.H) > 28,
  );
  const terpilih = [];
  while (terpilih.length < BANYAK && calon.length) {
    const nilai = ([, , h]) =>
      Math.min(
        utama.netral ? 180 : jarak(h, utama.H),
        ...terpilih.map(([, , x]) => jarak(h, x)),
      );
    calon.sort((a, b) => nilai(b) - nilai(a));
    terpilih.push(calon.shift());
  }
  return [
    {
      id: WARNA_ASLI,
      nama: "Asli",
      gelap: tema.gelap,
      aksen: tema.aksen,
      padu: `${namaWarna(tema.gelap)} dan ${namaWarna(tema.aksen)}`,
    },
    ...RONA.filter((r) => terpilih.includes(r)).map(([id, nama, h]) => {
      const ubah = pengubah(tema, h);
      const gelap = ubah(tema.gelap);
      const aksen = ubah(tema.aksen);
      // Ada tema yang gelapnya tetap, hanya warna aksennya yang berganti
      const satu = gelap === tema.gelap ? namaWarna(gelap) : nama.toLowerCase();
      return {
        id,
        nama,
        gelap,
        aksen,
        padu: `${satu} dan ${namaWarna(aksen)}`,
      };
    }),
  ];
}

export const cekWarna = (id) => RONA.some(([x]) => x === id);

// Tema yang hiasan bergambarnya punya versi warna lain di public/tema
const BERGAMBAR = new Set(["regol", "tamansari", "seulanga"]);

// Tema yang warnanya sudah diganti. warna: variabel CSS untuk semua warna di
// desainnya, dipasang di pembungkus undangan dan sampulnya.
export function warnai(tema, id) {
  const rona = RONA.find(([x]) => x === id)?.[2];
  if (rona === undefined || !pilihanWarna(tema).some((p) => p.id === id))
    return tema;
  const ubah = pengubah(tema, rona);
  const desain = tema.desain ?? tema.id;
  return {
    ...tema,
    warnaGambar: BERGAMBAR.has(desain) ? id : undefined,
    gelap: ubah(tema.gelap),
    aksen: ubah(tema.aksen),
    ...(tema.kelopak && { kelopak: ubah(tema.kelopak) }),
    warna: {
      ...Object.fromEntries(
        (WARNA_DESAIN[desain] ?? []).map((h) => [`--w-${h}`, ubah(`#${h}`)]),
      ),
      ...(desain === "seulanga" && {
        "--latar-aceh": `url("/tema/seulanga/${id}/latar.webp")`,
        "--tirai-aceh": `url("/tema/seulanga/${id}/tirai.webp")`,
      }),
    },
  };
}
