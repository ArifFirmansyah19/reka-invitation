// Draf dari halaman coba. Disimpan di IndexedDB perangkat pengunjung, termasuk
// fotonya, supaya bisa dilanjutkan dan ikut terbawa ke pesanan. Tidak ada yang
// dikirim ke server sebelum orangnya memesan dan menekan Simpan.
import { AWAL_COBA } from "./coba";

const NAMA = "reka-coba";
const TEMPAT = "draf";
const KUNCI = "terakhir";
const UMUR = 7 * 24 * 60 * 60 * 1000;
// Draf hanya masuk ke undangan yang dibuat tidak lama setelah ditandai
const SEGAR = 60 * 60 * 1000;

function jalankan(mode, kerja) {
  return new Promise((beres, gagal) => {
    const minta = indexedDB.open(NAMA, 1);
    minta.onupgradeneeded = () => minta.result.createObjectStore(TEMPAT);
    minta.onerror = () => gagal(minta.error);
    minta.onsuccess = () => {
      const db = minta.result;
      const t = db.transaction(TEMPAT, mode);
      const hasil = kerja(t.objectStore(TEMPAT));
      t.oncomplete = () => {
        db.close();
        beres(hasil.result);
      };
      t.onerror = t.onabort = () => {
        db.close();
        gagal(t.error);
      };
    };
  });
}

// Mode privat atau penyimpanan penuh boleh gagal, halamannya tetap jalan
export async function ambilDraf() {
  try {
    const d = await jalankan("readonly", (s) => s.get(KUNCI));
    if (!d) return null;
    if (Date.now() - d.waktu < UMUR) return d;
    await hapusDraf();
  } catch {}
  return null;
}
export async function tulisDraf(d) {
  try {
    await jalankan("readwrite", (s) =>
      s.put({ ...d, waktu: Date.now() }, KUNCI),
    );
  } catch {}
}
export async function hapusDraf() {
  try {
    await jalankan("readwrite", (s) => s.delete(KUNCI));
  } catch {}
}

// Alamat blob: hanya berlaku di halaman itu, jadi yang disimpan isinya
const isiBlob = new Map();
async function keBerkas(url) {
  if (!url?.startsWith("blob:")) return null;
  if (!isiBlob.has(url))
    isiBlob.set(
      url,
      await fetch(url)
        .then((r) => r.blob())
        .catch(() => null),
    );
  return isiBlob.get(url);
}
const bungkus = async (f) => {
  const berkas = await keBerkas(f?.url);
  return berkas ? { y: f.y, berkas } : null;
};
const lepas = (f) => {
  if (!f?.berkas) return null;
  const url = URL.createObjectURL(f.berkas);
  isiBlob.set(url, f.berkas);
  return { url, y: f.y };
};

export async function simpanCoba({ baris, idTema, idLagu }) {
  const { foto, amplop } = baris.isi;
  const [utama, wanita, pria, ...galeri] = await Promise.all(
    [foto.utama, foto.wanita, foto.pria, ...foto.galeri].map(bungkus),
  );
  await tulisDraf({
    idTema,
    idLagu,
    baris: {
      ...baris,
      isi: {
        ...baris.isi,
        foto: { utama, wanita, pria, galeri: galeri.filter(Boolean) },
        amplop: await Promise.all(
          amplop.map(async (a) => ({
            ...a,
            gambar: "",
            berkas: await keBerkas(a.gambar),
          })),
        ),
      },
    },
  });
}

// Dari bagian coba di halaman depan. Isian lain yang sudah ada di draf lama
// dibiarkan. Tidak menulis apa-apa kalau belum ada yang diubah.
export async function bawaDariDepan({ isian, foto, geser, idTema }) {
  const lama = await ambilDraf();
  const dasar = lama ? bukaCoba(lama) : AWAL_COBA;
  const [utama, ...galeri] = foto.map((f) => ({ url: f.url, y: geser }));
  const baru = {
    ...dasar,
    ...(isian.wanita.trim() !== AWAL_COBA.wanita && { wanita: isian.wanita }),
    ...(isian.pria.trim() !== AWAL_COBA.pria && { pria: isian.pria }),
    ...(isian.tanggal &&
      isian.tanggal !== AWAL_COBA.tanggal_acara && {
        tanggal_acara: isian.tanggal,
      }),
    isi: {
      ...dasar.isi,
      foto: utama ? { ...dasar.isi.foto, utama, galeri } : dasar.isi.foto,
    },
  };
  if (adaIsinya(saring(baru)))
    await simpanCoba({ baris: baru, idTema, idLagu: lama?.idLagu });
}

// Kebalikannya, untuk ditampilkan lagi di halaman coba
export function bukaCoba({ baris }) {
  const { foto, amplop } = baris.isi;
  return {
    ...baris,
    isi: {
      ...baris.isi,
      foto: {
        utama: lepas(foto.utama),
        wanita: lepas(foto.wanita),
        pria: lepas(foto.pria),
        galeri: foto.galeri.map(lepas).filter(Boolean),
      },
      amplop: amplop.map(({ berkas, ...a }) => ({
        ...a,
        ...(berkas && { gambar: lepas({ berkas }).url }),
      })),
    },
  };
}

// Urutan kuncinya tidak berpengaruh
const rapi = (v) =>
  Array.isArray(v)
    ? v.map(rapi)
    : v && typeof v === "object"
      ? Object.keys(v)
          .sort()
          .map((k) => [k, rapi(v[k])])
      : (v ?? "");
const sama = (a, b) => JSON.stringify(rapi(a)) === JSON.stringify(rapi(b));

// Hanya yang benar-benar diubah pengunjung. Nama, alamat, dan rekening contoh
// tidak boleh ikut masuk ke undangan asli.
export function saring(baris) {
  const contoh = AWAL_COBA.isi;
  const { isi } = baris;
  const beda = (o, c) =>
    Object.fromEntries(
      Object.entries(o ?? {}).filter(([k, v]) => v && !sama(v, c?.[k])),
    );
  const daftar = (a, c) => a.filter((x) => !c.some((y) => sama(x, y)));
  const hasil = {
    wanita: beda(isi.wanita, contoh.wanita),
    pria: beda(isi.pria, contoh.pria),
    tempat: beda(isi.tempat, contoh.tempat),
    kutipan: sama(isi.kutipan, contoh.kutipan) ? {} : isi.kutipan,
    busana: sama(isi.busana, contoh.busana) ? {} : isi.busana,
    acara: sama(isi.acara, contoh.acara) ? [] : isi.acara,
    cerita: daftar(isi.cerita, contoh.cerita),
    turut: daftar(isi.turut, contoh.turut).filter(Boolean),
    amplop: isi.amplop.filter(
      (a) =>
        a.berkas ||
        a.gambar ||
        (a.nomor && !contoh.amplop.some((y) => y.nomor === a.nomor)),
    ),
    siaran: sama(isi.siaran, contoh.siaran) ? "" : isi.siaran,
    zona: isi.zona === contoh.zona ? "" : isi.zona,
  };
  const kosong = (v) =>
    !v || (typeof v === "object" && Object.keys(v).length === 0);
  return {
    wanita: sama(baris.wanita, AWAL_COBA.wanita) ? "" : baris.wanita.trim(),
    pria: sama(baris.pria, AWAL_COBA.pria) ? "" : baris.pria.trim(),
    tanggal: sama(baris.tanggal_acara, AWAL_COBA.tanggal_acara)
      ? ""
      : baris.tanggal_acara,
    isi: Object.fromEntries(
      Object.entries(hasil).filter(([, v]) => !kosong(v)),
    ),
    foto: isi.foto,
  };
}
export const adaIsinya = (s) =>
  Boolean(
    s.wanita ||
    s.pria ||
    s.tanggal ||
    Object.keys(s.isi).length ||
    s.foto.utama ||
    s.foto.wanita ||
    s.foto.pria ||
    s.foto.galeri.length,
  );

// Ditandai saat memesan, lalu dibuka di halaman mengisi undangan yang baru
export async function tandaiDraf() {
  const d = await ambilDraf();
  if (d) await tulisDraf({ ...d, dipesan: Date.now() });
}
export async function ambilUntukPesanan() {
  const d = await ambilDraf();
  return d?.dipesan && Date.now() - d.dipesan < SEGAR ? d : null;
}
