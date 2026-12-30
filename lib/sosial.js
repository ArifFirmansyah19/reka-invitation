// Akun Instagram dan TikTok Reka. Yang disimpan nama akunnya, atau link utuh
// kalau yang ditempel link bagikan yang tidak memuat nama akun.
const NAMA = /^[A-Za-z0-9._]{1,30}$/;
const BUKAN_NAMA = ["p", "reel", "reels", "share", "stories", "explore", "tv"];
const HOST = {
  instagram: /^(www\.|m\.)?instagram\.com$/i,
  tiktok: /^(www\.|m\.|vt\.|vm\.)?tiktok\.com$/i,
};

// Menerima link profil, "@nama", atau nama saja. null berarti salah.
export function bacaSosial(jenis, tulisan) {
  const teks = tulisan.trim();
  if (!teks) return "";
  if (!teks.includes("/")) {
    const nama = teks.replace(/^@/, "");
    return NAMA.test(nama) ? nama : null;
  }
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(teks) ? teks : `https://${teks}`);
  } catch {
    return null;
  }
  if (!HOST[jenis].test(url.hostname)) return null;
  const bagian = url.pathname.split("/").filter(Boolean);
  const nama = (bagian[0] ?? "").replace(/^@/, "");
  const pendek = /^v[tm]\./i.test(url.hostname);
  const punyaNama =
    jenis === "tiktok"
      ? !pendek && bagian[0]?.startsWith("@")
      : !BUKAN_NAMA.includes(nama.toLowerCase());
  if (punyaNama && NAMA.test(nama)) return nama;
  const jalur = bagian.join("/");
  if (!/^[A-Za-z0-9._/@-]{1,150}$/.test(jalur)) return null;
  const host = pendek ? url.hostname.toLowerCase() : `www.${jenis}.com`;
  return `https://${host}/${jalur}`;
}

export const tautanSosial = (jenis, nilai) =>
  !nilai || nilai.startsWith("https://")
    ? (nilai ?? "")
    : jenis === "tiktok"
      ? `https://www.tiktok.com/@${nilai}`
      : `https://www.instagram.com/${nilai}/`;

// Nama akunnya saja, untuk ditulis di gambar. Kosong kalau linknya tidak memuat
// nama akun.
export function namaInstagram(nilai) {
  const nama = bacaSosial("instagram", nilai ?? "");
  return !nama || nama.startsWith("https") ? "" : nama;
}
