// Nama warna dalam bahasa sehari-hari untuk pesan busana. Yang tidak ada di
// daftar dicoba dari kata dasarnya, misalnya "hijau tua" atau "biru pastel".
const WARNA = {
  __proto__: null,
  putih: "#FFFFFF",
  "putih tulang": "#F3EEE1",
  "broken white": "#F5F0E6",
  gading: "#F4EBD0",
  ivory: "#F6F0DC",
  krem: "#F0E2C4",
  cream: "#F0E2C4",
  beige: "#E3D3B8",
  nude: "#E0BFA8",
  champagne: "#EBD9B4",
  mocca: "#A47B5E",
  moka: "#A47B5E",
  "mocha mousse": "#A47864",
  milo: "#8A6148",
  khaki: "#B9A57C",
  coklat: "#7A4B2C",
  cokelat: "#7A4B2C",
  "coklat susu": "#B58A68",
  terakota: "#C4673F",
  terracotta: "#C4673F",
  bata: "#A8442F",
  tembaga: "#B26E3E",
  emas: "#C9A24B",
  gold: "#C9A24B",
  "rose gold": "#C9908A",
  perak: "#BFC3C7",
  silver: "#BFC3C7",
  hitam: "#1C1B1D",
  "abu abu": "#8D8F92",
  abu: "#8D8F92",
  grey: "#8D8F92",
  charcoal: "#43474B",
  merah: "#C0272D",
  marun: "#7B1E2B",
  maroon: "#7B1E2B",
  burgundy: "#6A1B2D",
  wine: "#5E1A2C",
  "merah bata": "#A8442F",
  "merah muda": "#F2A9B8",
  "merah jambu": "#F2A9B8",
  pink: "#F2A0B5",
  "dusty pink": "#D4A1A3",
  "dusty rose": "#C68F92",
  fuchsia: "#C2277D",
  magenta: "#B5277A",
  salem: "#F2A58E",
  salmon: "#F2A58E",
  peach: "#F7C6A5",
  persik: "#F7C6A5",
  coral: "#F08068",
  koral: "#F08068",
  oranye: "#EB7A2D",
  orange: "#EB7A2D",
  jingga: "#EB7A2D",
  kuning: "#F4C534",
  mustard: "#CF9B2B",
  mustar: "#CF9B2B",
  kunyit: "#DD9A22",
  lemon: "#F5E663",
  hijau: "#3E8B4A",
  sage: "#A3B18A",
  "sage green": "#A3B18A",
  "hijau sage": "#A3B18A",
  mint: "#B2DDC4",
  olive: "#737A3C",
  zaitun: "#737A3C",
  army: "#545B34",
  "hijau army": "#545B34",
  emerald: "#127A57",
  zamrud: "#127A57",
  "hijau botol": "#174A37",
  "hijau lumut": "#69713B",
  "hijau daun": "#4E9A47",
  tosca: "#2FA8A0",
  toska: "#2FA8A0",
  teal: "#1D7373",
  biru: "#2F66B0",
  "biru langit": "#8FC4EA",
  "sky blue": "#8FC4EA",
  "baby blue": "#B5D6F0",
  "dusty blue": "#8FA8BF",
  "biru dongker": "#1D2A4D",
  dongker: "#1D2A4D",
  navy: "#1D2A4D",
  "biru laut": "#1F5F8B",
  "biru elektrik": "#1F4FE0",
  benhur: "#1F4FA3",
  denim: "#4A6A8F",
  ungu: "#6E4397",
  lilac: "#C4AEDC",
  lavender: "#BFB2E0",
  violet: "#7A4FB0",
  mauve: "#A9849B",
  plum: "#6A2F55",
  terong: "#4B2545",
};

const INGGRIS = {
  __proto__: null,
  red: "merah",
  blue: "biru",
  green: "hijau",
  yellow: "kuning",
  purple: "ungu",
  brown: "coklat",
  white: "putih",
  black: "hitam",
};

// Yang sering dipakai, tinggal ditekan
export const WARNA_UMUM = [
  "Sage",
  "Broken white",
  "Champagne",
  "Dusty pink",
  "Terakota",
  "Mocca",
  "Navy",
  "Maroon",
];

const rapikan = (nama) =>
  nama
    .toLowerCase()
    .replace(/^warna\s+/, "")
    .replace(/[^a-z]+/g, " ")
    .trim();

const campur = (hex, ke, kadar) =>
  `#${[1, 3, 5]
    .map((i) => {
      const asal = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(asal + (ke - asal) * kadar)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`.toUpperCase();

const SIFAT = [
  [/^(tua|gelap|pekat|dark)$/, 0, 0.38],
  [/^(muda|terang|light)$/, 255, 0.45],
  [/^(pastel|soft|lembut)$/, 255, 0.6],
];

// "Ungu lilac" dibaca sebagai lilac
const dasar = (kata = "") =>
  WARNA[kata] ??
  (WARNA[kata.split(" ")[0]] && WARNA[kata.split(" ").slice(1).join(" ")]);

// "Hijau tua" atau "light blue" menjadi kode warnanya. null kalau tidak dikenal.
export function cariWarna(nama) {
  const kata = rapikan(nama);
  const pas = dasar(kata);
  if (pas) return pas;
  const bagian = kata.split(" ");
  for (const [pola, ke, kadar] of SIFAT)
    for (const [sifat, sisa] of [
      [bagian.at(-1), bagian.slice(0, -1)],
      [bagian[0], bagian.slice(1)],
    ]) {
      const asal =
        pola.test(sifat) && dasar(INGGRIS[sisa[0]] ?? sisa.join(" "));
      if (asal) return campur(asal, ke, kadar);
    }
  return dasar(INGGRIS[kata]) ?? null;
}
