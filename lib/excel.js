// Membaca daftar tamu dari Excel (.xlsx) atau CSV langsung di browser.
// Filenya tidak dikirim ke mana pun, hanya hasil bacaannya yang disimpan.

const UKURAN_MAKS = 5 * 1024 * 1024;
export const NAMA_MAKS = 60;

async function isiZip(buffer) {
  const v = new DataView(buffer);
  let akhir = buffer.byteLength - 22;
  while (akhir >= 0 && v.getUint32(akhir, true) !== 0x06054b50) akhir--;
  if (akhir < 0) throw new Error();
  const berkas = {};
  let p = v.getUint32(akhir + 16, true);
  for (let n = v.getUint16(akhir + 10, true); n > 0; n--) {
    const panjang = v.getUint16(p + 28, true);
    const nama = new TextDecoder().decode(
      new Uint8Array(buffer, p + 46, panjang),
    );
    berkas[nama] = {
      padat: v.getUint16(p + 10, true) === 8,
      ukuran: v.getUint32(p + 20, true),
      letak: v.getUint32(p + 42, true),
    };
    p += 46 + panjang + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return async (nama) => {
    const b = berkas[nama];
    if (!b) return null;
    const mulai =
      b.letak +
      30 +
      v.getUint16(b.letak + 26, true) +
      v.getUint16(b.letak + 28, true);
    const data = new Blob([new Uint8Array(buffer, mulai, b.ukuran)]);
    const teks = b.padat
      ? await new Response(
          data.stream().pipeThrough(new DecompressionStream("deflate-raw")),
        ).text()
      : await data.text();
    return new DOMParser().parseFromString(teks, "application/xml");
  };
}

const semua = (simpul, nama) => [...simpul.getElementsByTagNameNS("*", nama)];
const gabung = (simpul) =>
  semua(simpul, "t")
    .filter((t) => t.parentNode.localName !== "rPh")
    .map((t) => t.textContent)
    .join("");
const nomorKolom = (alamat) =>
  [...alamat.replace(/\d/g, "")].reduce(
    (n, h) => n * 26 + h.charCodeAt(0) - 64,
    0,
  ) - 1;

async function dariXlsx(berkas) {
  const buka = await isiZip(await berkas.arrayBuffer());
  const [kata, buku, hubungan] = await Promise.all([
    buka("xl/sharedStrings.xml"),
    buka("xl/workbook.xml"),
    buka("xl/_rels/workbook.xml.rels"),
  ]);
  const daftarKata = kata ? semua(kata, "si").map(gabung) : [];
  // Lembar yang paling kiri di Excel belum tentu sheet1.xml
  const idLembar = semua(buku, "sheet")[0].getAttributeNS(
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "id",
  );
  const tujuan = semua(hubungan, "Relationship")
    .find((r) => r.getAttribute("Id") === idLembar)
    .getAttribute("Target");
  const lembar = await buka(
    tujuan.startsWith("/") ? tujuan.slice(1) : `xl/${tujuan}`,
  );
  return semua(lembar, "row").map((baris) => {
    const hasil = [];
    semua(baris, "c").forEach((sel, i) => {
      const jenis = sel.getAttribute("t");
      const nilai = semua(sel, "v")[0]?.textContent ?? "";
      const alamat = sel.getAttribute("r");
      hasil[alamat ? nomorKolom(alamat) : i] =
        jenis === "s"
          ? (daftarKata[Number(nilai)] ?? "")
          : jenis === "inlineStr"
            ? gabung(sel)
            : nilai;
    });
    return hasil;
  });
}

function dariCsv(teks) {
  const pertama = teks.split("\n", 1)[0];
  const pemisah = [";", "\t", ","].find((p) => pertama.includes(p)) ?? ",";
  const baris = [[""]];
  let kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const h = teks[i];
    const kini = baris.at(-1);
    if (h === '"' && kutip && teks[i + 1] === '"')
      kini[kini.length - 1] += teks[++i];
    else if (h === '"') kutip = !kutip;
    else if (h === pemisah && !kutip) kini.push("");
    else if (h === "\n" && !kutip) baris.push([""]);
    else if (h !== "\r") kini[kini.length - 1] += h;
  }
  return baris;
}

// 0812-3456-7890 atau 6.28123E+12 menjadi 6281234567890. null berarti salah.
export function rapikanNomor(nilai) {
  let teks = String(nilai ?? "").trim();
  if (/^\d+([.,]\d+)?e\+?\d+$/i.test(teks))
    teks = Number(teks.replace(",", ".")).toFixed(0);
  const angka = teks
    .replace(/\.0$/, "")
    .replace(/\D/g, "")
    .replace(/^620/, "62")
    .replace(/^0(?=8)/, "62")
    .replace(/^(?=8\d{8,11}$)/, "62");
  if (!angka) return "";
  return /^[1-9]\d{8,14}$/.test(angka) ? angka : null;
}

// Hasilnya { tamu: [{ nama, nomor }], salah: [{ baris, nama, sebab }] }
export async function bacaTamu(berkas) {
  if (berkas.size > UKURAN_MAKS)
    throw new Error("File terlalu besar. Maksimal 5 MB.");
  let baris;
  try {
    baris = /\.(csv|txt)$/i.test(berkas.name)
      ? dariCsv((await berkas.text()).replace(/^\uFEFF/, ""))
      : await dariXlsx(berkas);
  } catch {
    throw new Error(
      "File tidak bisa dibaca. Simpan sebagai Excel (.xlsx) atau CSV, lalu coba lagi.",
    );
  }
  // Judul kolom dicari di beberapa baris teratas. Tanpa judul: kolom A dan B.
  let [kolomNama, kolomNomor, mulai] = [0, 1, 0];
  for (let i = 0; i < Math.min(5, baris.length); i++) {
    const judul = Array.from(baris[i], (x) =>
      String(x ?? "")
        .trim()
        .toLowerCase(),
    );
    const n = judul.findIndex((x) => /^nama/.test(x));
    if (n < 0) continue;
    const h = judul.findIndex((x) =>
      /nomor|no\.? ?(hp|wa)|^hp|^wa|whatsapp|telepon/.test(x),
    );
    [kolomNama, kolomNomor, mulai] = [n, h < 0 ? n + 1 : h, i + 1];
    break;
  }
  const hasil = { tamu: [], salah: [] };
  baris.slice(mulai).forEach((b, i) => {
    const nama = String(b[kolomNama] ?? "")
      .trim()
      .replace(/\s+/g, " ");
    const mentah = String(b[kolomNomor] ?? "").trim();
    if (!nama && !mentah) return;
    const nomor = rapikanNomor(mentah);
    const sebab = !nama
      ? "Namanya kosong"
      : nama.length > NAMA_MAKS
        ? `Nama lebih dari ${NAMA_MAKS} huruf`
        : nomor === null
          ? `Nomor ${mentah} belum benar`
          : !nomor
            ? "Nomornya kosong"
            : "";
    if (sebab) hasil.salah.push({ baris: mulai + i + 1, nama, sebab });
    else hasil.tamu.push({ nama, nomor });
  });
  return hasil;
}
