// Draf dari halaman coba. Disimpan di IndexedDB perangkat pengunjung, termasuk
// fotonya, supaya bisa dilanjutkan dan ikut terbawa ke pesanan. Tidak ada yang
// dikirim ke server sebelum orangnya memesan dan menekan Simpan.
import { daftarSiaran } from "./siaran";
import { AWAL_COBA } from "./coba";
import { rapikanSusun } from "./susun";

const NAMA = "reka-coba";
const TEMPAT = "draf";
const LAMA = "terakhir";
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

// Tiap akun punya draf sendiri di perangkat ini. Tanda akunnya dibaca dari
// cookie yang dipasang server saat masuk dan dihapus saat keluar.
const TAMU = "tamu";
const pemilikKini = () => {
  const id = document.cookie.match(/(?:^|; )reka-akun=([\w-]+)/)?.[1];
  return id ? `akun:${id}` : TAMU;
};
// Diingat sejak drafnya dibuka. Kalau akunnya diganti dari tab lain, tab ini
// tetap menulis ke draf pemilik semula.
let pemilik = null;

// Halaman yang masih menampilkan draf akun sebelumnya dimuat ulang, misalnya
// setelah keluar lalu menekan tombol kembali
if (typeof window !== "undefined") {
  const periksa = () => {
    if (
      document.visibilityState === "visible" &&
      pemilik?.startsWith("akun:") &&
      pemilik !== pemilikKini()
    )
      window.location.reload();
  };
  window.addEventListener("pageshow", periksa);
  document.addEventListener("visibilitychange", periksa);
}

// Mengembalikan draf milik akun ini saja. Yang diisi sebelum masuk menjadi milik
// akun yang masuk, lalu dihapus dari tempat tamu supaya akun lain tidak melihat.
function rapikan(milik) {
  let hasil = null;
  return jalankan("readwrite", (s) => {
    const minta = s.openCursor();
    const semua = new Map();
    minta.onsuccess = () => {
      const c = minta.result;
      if (c) {
        if (Date.now() - c.value.waktu < UMUR) semua.set(c.key, c.value);
        else c.delete();
        c.continue();
        return;
      }
      // Draf lama tidak punya tanda pemilik, jadi hanya untuk yang belum masuk
      const lama = semua.get(LAMA);
      if (lama) {
        if (milik === TAMU && !semua.has(TAMU)) {
          semua.set(TAMU, lama);
          s.put(lama, TAMU);
        }
        s.delete(LAMA);
      }
      hasil = semua.get(milik) ?? null;
      const tamu = milik !== TAMU && semua.get(TAMU);
      if (tamu) {
        if (!hasil || tamu.waktu > hasil.waktu) {
          hasil = tamu;
          s.put(tamu, milik);
        }
        s.delete(TAMU);
      }
    };
    return minta;
  }).then(() => hasil);
}

// Mode privat atau penyimpanan penuh boleh gagal, halamannya tetap jalan
async function baca() {
  try {
    return await rapikan((pemilik ??= pemilikKini()));
  } catch {
    return null;
  }
}
export function ambilDraf() {
  pemilik = pemilikKini();
  return baca();
}
export async function tulisDraf(d) {
  const milik = (pemilik ??= pemilikKini());
  try {
    await jalankan("readwrite", (s) =>
      s.put({ ...d, waktu: Date.now() }, milik),
    );
  } catch {}
}
export async function hapusDraf() {
  const milik = (pemilik ??= pemilikKini());
  try {
    await jalankan("readwrite", (s) => s.delete(milik));
  } catch {}
}

// Catatan pekerjaan Studio, lihat lib/kerja.js. Selalu dibaca dengan tanda akun
// yang sedang masuk.
const kunciKerja = () => `${pemilikKini()}|kerja`;
export async function bacaKerja() {
  try {
    return (await jalankan("readonly", (s) => s.get(kunciKerja()))) ?? null;
  } catch {
    return null;
  }
}
export async function tulisCatatan(d) {
  try {
    await jalankan("readwrite", (s) => s.put(d, kunciKerja()));
  } catch {}
}
export async function buangKerja() {
  try {
    await jalankan("readwrite", (s) => s.delete(kunciKerja()));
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
  const asli = berkas && (await keBerkas(f.asli?.url));
  return berkas
    ? { y: f.y, berkas, ...(asli && { asli, sunting: f.sunting }) }
    : null;
};
const keAlamat = (berkas) => {
  const url = URL.createObjectURL(berkas);
  isiBlob.set(url, berkas);
  return url;
};
const lepas = (f) =>
  f?.berkas
    ? {
        url: keAlamat(f.berkas),
        y: f.y,
        ...(f.asli && {
          asli: { url: keAlamat(f.asli) },
          sunting: f.sunting,
        }),
      }
    : null;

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
// dibiarkan. Hasilnya true kalau ada draf yang tersimpan.
export async function bawaDariDepan({ isian, foto, geser, idTema }) {
  const lama = await baca();
  const dasar = lama ? bukaCoba(lama) : AWAL_COBA;
  const [utama, ...galeri] = foto.map((f) => ({ url: f.url, y: geser }));
  const baru = {
    ...dasar,
    wanita: isian.wanita.trim() || AWAL_COBA.wanita,
    pria: isian.pria.trim() || AWAL_COBA.pria,
    tanggal_acara: isian.tanggal || AWAL_COBA.tanggal_acara,
    isi: {
      ...dasar.isi,
      foto: { ...dasar.isi.foto, utama: utama ?? null, galeri },
    },
  };
  // Dikosongkan lagi oleh pengunjung: drafnya ikut dihapus
  if (!adaIsinya(saring(baru))) {
    if (lama) await hapusDraf();
    return false;
  }
  await simpanCoba({ baris: baru, idTema, idLagu: lama?.idLagu });
  return true;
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
    siaran: daftarSiaran(isi.siaran).filter((s) => s.url !== contoh.siaran),
    zona: isi.zona === contoh.zona ? "" : isi.zona,
    susun: rapikanSusun(isi.susun),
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
  const d = await baca();
  if (d) await tulisDraf({ ...d, dipesan: Date.now() });
}
export async function ambilUntukPesanan() {
  const d = await ambilDraf();
  return d?.dipesan && Date.now() - d.dipesan < SEGAR ? d : null;
}
