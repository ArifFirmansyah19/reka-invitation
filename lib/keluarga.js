// Kalimat keluarga di undangan, misalnya "Putri kedua dari Bapak H. Surya dan
// Almh. Ibu Ratna". Disusun dari urutan anak dan nama orang tua, supaya
// pengantin tidak perlu mengetik kalimatnya sendiri.
export const URUTAN_ANAK = [
  "tunggal",
  "pertama",
  "kedua",
  "ketiga",
  "keempat",
  "kelima",
  "keenam",
  "ketujuh",
  "bungsu",
];
const ANAK = { wanita: "Putri", pria: "Putra" };
const SEBUTAN = { ayah: "Bapak", ibu: "Ibu" };
const MENDIANG = { ayah: "Alm.", ibu: "Almh." };

export const ORTU_KOSONG = { ke: "", ayah: {}, ibu: {} };

const satu = (siapa, o) =>
  o?.nama?.trim() && !o.sembunyi
    ? [o.mendiang && MENDIANG[siapa], SEBUTAN[siapa], o.gelar, o.nama]
        .map((x) => (x || "").trim())
        .filter(Boolean)
        .join(" ")
    : "";

export function tulisKeluarga(siapa, ortu) {
  const orangTua = [satu("ayah", ortu.ayah), satu("ibu", ortu.ibu)]
    .filter(Boolean)
    .join(" dan ");
  if (!orangTua) return "";
  return `${[ANAK[siapa], ortu.ke].filter(Boolean).join(" ")} dari ${orangTua}`;
}

// Kebalikannya, untuk undangan yang kalimatnya diketik sebelum ada formulir
// ini. null berarti kalimatnya tidak berpola, jadi tetap diketik sendiri.
const POLA =
  /^(?:Putri|Putra)(?: (\S+))? dari (?:(Alm\. )?Bapak (.+?))?(?: dan )?(?:(Almh\. )?Ibu (.+))?$/;
export function uraiKeluarga(kalimat = "") {
  const teks = kalimat.trim();
  if (!teks) return ORTU_KOSONG;
  const m = POLA.exec(teks);
  if (!m || (m[1] && !URUTAN_ANAK.includes(m[1])) || (!m[3] && !m[5]))
    return null;
  return {
    ke: m[1] ?? "",
    ayah: { nama: m[3] ?? "", mendiang: Boolean(m[2]) },
    ibu: { nama: m[5] ?? "", mendiang: Boolean(m[4]) },
  };
}
