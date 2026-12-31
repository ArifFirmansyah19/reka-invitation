// Merapikan huruf besar nama orang: "arif chandra firmansyah" dan "ARIF
// CHANDRA" jadi "Arif Chandra Firmansyah". Kata yang sudah bercampur besar
// kecil dibiarkan, karena itu memang ditulis pemiliknya.
const GELAR = Object.fromEntries(
  "S.Pd M.Pd S.Pd.I M.Pd.I S.Ag M.Ag S.T M.T S.E M.E M.M S.H M.H S.Kom M.Kom S.Si M.Si S.Sos M.Sos S.IP M.IP S.Kep M.Kep S.K.M M.K.M S.Ked S.Farm M.Farm S.Gz S.Psi M.Psi S.Hum M.Hum S.Ak M.Ak S.P M.P S.Pt S.K.H S.Pi S.S.T A.Md A.Ma M.Sc B.Sc M.B.A Ph.D Lc"
    .split(" ")
    .map((g) => [g.replace(/\./g, "").toLowerCase(), g]),
);
// Yang juga terbaca sebagai nama, jadi hanya dikenali kalau pakai titik/koma
const RANCU = new Set(
  "st mt se me mm sh mh sp mp sip mip mag sag ama".split(" "),
);
const KECIL = new Set(["bin", "binti"]);
const DOKTER = /^(?:dr|drg|drh|apt)\.$/i;

// Setelah tanda petik tetap kecil: Nur'aini, Ma'ruf
const awalBesar = (kata) =>
  kata
    .toLowerCase()
    .replace(/(^|[^\p{L}\p{N}'’`])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());

function gelar(kata, setelahKoma, terakhir) {
  const sp = /^sp\.([a-z]{1,4})(\.?)$/i.exec(kata);
  if (sp) {
    const bidang = /^(?:an|rad|par)$/i.test(sp[1])
      ? awalBesar(sp[1])
      : sp[1].toUpperCase();
    return `Sp.${bidang}${sp[2]}`;
  }
  const polos = kata.replace(/\./g, "").toLowerCase();
  if (!Object.hasOwn(GELAR, polos)) return null;
  if (/\../.test(kata) || setelahKoma || (terakhir && !RANCU.has(polos)))
    return GELAR[polos] + (kata.endsWith(".") ? "." : "");
  return null;
}

export function besarAwal(nama = "") {
  const semuaBesar = !/\p{Ll}/u.test(nama);
  let koma = false;
  const banyak = nama.trim().split(/\s+/).length;
  let ke = 0;
  return nama.replace(/[^\s,]+|,/g, (kata) => {
    if (kata === ",") {
      koma = true;
      return kata;
    }
    ke++;
    const kecil = kata === kata.toLowerCase();
    const besar = kata === kata.toUpperCase();
    if (!kecil && !besar) return kata;
    const g = gelar(kata, koma, ke > 1 && ke === banyak);
    if (g) return g;
    // "Dr." (doktor) dan "dr." (dokter) berbeda, jadi ikut yang diketik
    if (DOKTER.test(kata))
      return kecil || /^(?:drg|drh|apt)/i.test(kata)
        ? kata.toLowerCase()
        : "Dr.";
    if (/^kh\.?$/i.test(kata)) return kata.toUpperCase();
    if (KECIL.has(kata.toLowerCase()) && ke > 1) return kata.toLowerCase();
    if (besar) {
      const singkatan = koma || !/[AEIOUY]/.test(kata) || kata.length <= 3;
      if (semuaBesar ? koma || !/[AEIOUY]/.test(kata) : singkatan) return kata;
    }
    return awalBesar(kata);
  });
}

// Dipasang di onBlur kolom nama: dirapikan setelah selesai mengetik, supaya
// kursornya tidak meloncat
export const rapikanNama = (ubah) => (e) => {
  const rapi = besarAwal(e.target.value);
  if (rapi !== e.target.value) ubah({ target: { value: rapi } });
};
