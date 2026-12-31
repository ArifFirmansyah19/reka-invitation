// Link siaran langsung. Undangan lama menyimpan satu link berupa tulisan saja,
// yang baru berupa daftar { url, nama }. Keduanya dibaca di sini.
export const SIARAN_MAKS = 4;

export const daftarSiaran = (nilai) =>
  (Array.isArray(nilai) ? nilai : [nilai])
    .map((s) => (typeof s === "string" ? { url: s } : s))
    .filter((s) => typeof s?.url === "string" && s.url.trim());

const TEMPAT = [
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)zoom\.us$/, "Zoom"],
  [/^meet\.google\.com$/, "Google Meet"],
  [/(^|\.)(facebook\.com|fb\.watch)$/, "Facebook"],
];
export function tempatSiaran(url) {
  try {
    const { hostname } = new URL(url);
    return TEMPAT.find(([pola]) => pola.test(hostname))?.[1] ?? "";
  } catch {
    return "";
  }
}

// Tulisan tombolnya. Dua link di tempat yang sama diberi nomor.
export function tombolSiaran(nilai) {
  const daftar = daftarSiaran(nilai);
  if (daftar.length === 1)
    return [{ url: daftar[0].url, teks: daftar[0].nama || "Buka siaran" }];
  const dasar = daftar.map((s) => {
    const di = tempatSiaran(s.url);
    return s.nama || (di ? `Buka di ${di}` : "Buka siaran");
  });
  return daftar.map((s, i) => ({
    url: s.url,
    teks:
      dasar.filter((t) => t === dasar[i]).length > 1
        ? `${dasar[i]} ${dasar.slice(0, i + 1).filter((t) => t === dasar[i]).length}`
        : dasar[i],
  }));
}
