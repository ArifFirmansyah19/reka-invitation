// Memisahkan gelar dari nama lengkap, supaya di undangan gelarnya bisa ditulis
// lebih kecil di baris sendiri. H., Hj., Raden, dan sejenisnya tetap menyatu
// dengan namanya.
const DEPAN =
  /^(?:prof|dr|drg|drh|drs|dra|ir|apt|ns)\.(?:\s*(?:prof|dr|drg|drh|drs|dra|ir|apt|ns)\.)*\s+/i;
const TANPA_TITIK = new Set(
  "SPd MPd SPdI MPdI SAg MAg ST MT SE ME MM SH MH SKom MKom SSi MSi SSos SIP MIP SKep MKep SKM MKM SKed SFarm SGz SPsi MPsi SHum MHum SAk MAk SP MP SPt SKH SPi SST AMd AMa MBA MSc BSc PhD Lc LLM CPA Ak CA Gr Ners".split(
    " ",
  ),
);
const BERTITIK =
  /^(?:(?:S|M|D|B|Sp|Ph|LL)\.[A-Z]|A\.M[da]\b|(?:Lc|Gr|Ak|Ns|Apt|apt)\.$)[A-Za-z.()]*$/;

const adalahGelar = (kata) =>
  BERTITIK.test(kata) || TANPA_TITIK.has(kata.replace(/\.$/, ""));
// "S.Pd" jadi "S.Pd."
const rapi = (kata) =>
  /\.[A-Za-z]+$/.test(kata) && !kata.endsWith(")") ? `${kata}.` : kata;

export function uraiGelar(lengkap = "") {
  let nama = lengkap.replace(/\s+/g, " ").trim();
  const depan = DEPAN.exec(nama)?.[0].trim() ?? "";
  nama = nama.slice(depan.length).trim();
  const [awal, ...sisa] = nama.split(",");
  let belakang = [];
  if (sisa.length) {
    belakang = sisa
      .join(" ")
      // "S. Pd" ditulis dengan spasi
      .replace(/\b(S|M|D|A|Sp|Ph)\.\s+(?=[A-Z])/g, "$1.")
      .split(" ")
      .filter(Boolean);
    // Setelah koma bukan gelar, misalnya nama daerah: biarkan apa adanya
    // Gelar profesi seperti IPM ikut, asal ada gelar lain yang dikenali
    const mirip = (k) => adalahGelar(k) || /^[A-Z]{2,6}$|\./.test(k);
    if (!belakang.some(adalahGelar) || !belakang.every(mirip)) belakang = [];
    else nama = awal.trim();
  }
  // Ditulis tanpa koma: dibaca dari belakang, minimal satu kata tetap nama
  const kata = nama.split(" ");
  while (kata.length > 1 && adalahGelar(kata.at(-1)))
    belakang.unshift(kata.pop());
  return {
    depan,
    nama: kata.join(" "),
    belakang: belakang.map(rapi).join(", "),
  };
}
