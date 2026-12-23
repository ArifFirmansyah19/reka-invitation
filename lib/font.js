import {
  Anton,
  Bangers,
  Bodoni_Moda,
  Cormorant_Garamond,
  Cormorant_Upright,
  Gilda_Display,
  Gloock,
  Mea_Culpa,
  Pinyon_Script,
  Plus_Jakarta_Sans,
  Sacramento,
  Scheherazade_New,
  Unbounded,
  UnifrakturMaguntia,
} from "next/font/google";

// Font utama website
export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

// Font khusus tema undangan. preload dimatikan supaya halaman tetap ringan.
const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  preload: false,
});
const bangers = Bangers({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bangers",
  preload: false,
});
const bodoni = Bodoni_Moda({
  weight: "500",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-bodoni",
  preload: false,
});
const cormorant = Cormorant_Upright({
  weight: "600",
  subsets: ["latin"],
  variable: "--font-cormorant",
  preload: false,
});
const gilda = Gilda_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gilda",
  preload: false,
});
const gloock = Gloock({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gloock",
  preload: false,
});
const pinyon = Pinyon_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pinyon",
  preload: false,
});
const sacramento = Sacramento({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-sacramento",
  preload: false,
});
const unbounded = Unbounded({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-unbounded",
  preload: false,
});

const fraktur = UnifrakturMaguntia({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-fraktur",
  preload: false,
});

const garamond = Cormorant_Garamond({
  weight: "600",
  subsets: ["latin"],
  variable: "--font-garamond",
  preload: false,
});
const meaculpa = Mea_Culpa({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-meaculpa",
  preload: false,
});

const arab = Scheherazade_New({
  weight: "400",
  subsets: ["arabic"],
  variable: "--font-arab",
  preload: false,
});

export const fontTema = [
  anton,
  arab,
  bangers,
  bodoni,
  cormorant,
  fraktur,
  garamond,
  gilda,
  gloock,
  meaculpa,
  pinyon,
  sacramento,
  unbounded,
]
  .map((font) => font.variable)
  .join(" ");
