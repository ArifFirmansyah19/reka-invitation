import { NAMA_MAKS, rapikanNomor } from "./excel";

// Kontak dari HP pengguna. Pemilihnya milik browser: Reka hanya menerima yang
// dicentang, tidak pernah melihat seluruh isi kontaknya.
export const bisaPilihKontak = () =>
  typeof navigator !== "undefined" &&
  typeof navigator.contacts?.select === "function";

// Satu kontak bisa punya beberapa nomor. Nomor HP Indonesia didahulukan supaya
// bukan nomor rumah atau kantor yang terpakai.
function rapikan({ nama, nomor }) {
  const ada = nomor.map((n) => rapikanNomor(n)).filter(Boolean);
  return {
    nama: nama.trim().replace(/\s+/g, " ").slice(0, NAMA_MAKS),
    nomor: ada.find((n) => n.startsWith("628")) ?? ada[0] ?? "",
  };
}

export async function pilihKontak() {
  const hasil = await navigator.contacts.select(["name", "tel"], {
    multiple: true,
  });
  return hasil.map((k) =>
    rapikan({ nama: k.name?.find(Boolean) ?? "", nomor: k.tel ?? [] }),
  );
}

const MAKS = 40 * 1024 * 1024;

// Android lama menulis nama berhuruf khusus sebagai =C3=A9
function bacaKutip(teks) {
  const bita = [];
  for (let i = 0; i < teks.length; i++) {
    const heks = teks[i] === "=" && teks.slice(i + 1, i + 3);
    if (heks && /^[0-9a-f]{2}$/i.test(heks)) {
      bita.push(parseInt(heks, 16));
      i += 2;
    } else bita.push(...new TextEncoder().encode(teks[i]));
  }
  return new TextDecoder().decode(new Uint8Array(bita));
}
const lepas = (teks) =>
  teks.replace(/\\n/gi, " ").replace(/\\([,;:\\])/g, "$1");

// File kontak (.vcf) dari iPhone, Android, atau Google Kontak
export function bacaVcf(teks) {
  const baris = teks
    .replace(/\r\n?/g, "\n")
    // Baris yang dilipat disambung lagi
    .replace(/\n[ \t]/g, "")
    .split("\n");
  const semua = [];
  let kini = null;
  for (let i = 0; i < baris.length; i++) {
    const titik = baris[i].indexOf(":");
    if (titik < 0) continue;
    const kepala = baris[i].slice(0, titik).toUpperCase();
    let nilai = baris[i].slice(titik + 1);
    const kunci = kepala.split(";")[0].replace(/^.*\./, "");
    if (kunci === "BEGIN") kini = { fn: "", n: "", nomor: [] };
    if (!kini || !["FN", "N", "TEL", "END"].includes(kunci)) continue;
    if (kepala.includes("QUOTED-PRINTABLE")) {
      while (nilai.endsWith("=") && i + 1 < baris.length)
        nilai = nilai.slice(0, -1) + baris[++i];
      nilai = bacaKutip(nilai);
    }
    if (kunci === "FN") kini.fn ||= lepas(nilai);
    if (kunci === "N") {
      const [belakang = "", depan = "", tengah = ""] = nilai
        .split(/(?<!\\);/)
        .map(lepas);
      kini.n = [depan, tengah, belakang].filter(Boolean).join(" ");
    }
    if (kunci === "TEL") kini.nomor.push(nilai.replace(/^tel:/i, ""));
    if (kunci === "END") {
      semua.push(rapikan({ nama: kini.fn || kini.n, nomor: kini.nomor }));
      kini = null;
    }
  }
  return semua;
}

function rapikanDaftar(teks) {
  const hasil = bacaVcf(teks).filter((k) => k.nomor);
  if (!hasil.length)
    throw new Error("Tidak ada nomor HP di kontak yang dikirim.");
  const ada = new Set();
  return hasil
    .filter((k) => !ada.has(k.nomor + k.nama) && ada.add(k.nomor + k.nama))
    .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
}

export async function bacaFileKontak(berkas) {
  if (berkas.size > MAKS) throw new Error("File kontaknya terlalu besar.");
  return rapikanDaftar(await berkas.text());
}

// Kontak yang baru dibagikan dari aplikasi Kontak, dititipkan public/sw.js.
// Sekali diambil langsung dihapus. null kalau tidak ada.
export async function ambilTitipan() {
  if (typeof caches === "undefined") return null;
  const c = await caches.open("reka-titipan");
  const titipan = await c.match("/kontak-titipan");
  if (!titipan) return null;
  await c.delete("/kontak-titipan");
  const umur = Date.now() - Number(titipan.headers.get("x-saat"));
  if (!(umur < 60 * 60 * 1000)) return null;
  return rapikanDaftar(await titipan.text());
}

export const diAndroid = () =>
  typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);
