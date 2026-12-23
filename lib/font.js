import {
  Anton,
  Bangers,
  Bodoni_Moda,
  Cormorant_Upright,
  Gilda_Display,
  Gloock,
  Pinyon_Script,
  Plus_Jakarta_Sans,
  Sacramento,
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

export const fontTema = [
  anton,
  bangers,
  bodoni,
  cormorant,
  fraktur,
  gilda,
  gloock,
  pinyon,
  sacramento,
  unbounded,
]
  .map((font) => font.variable)
  .join(" ");
