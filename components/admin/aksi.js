"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dbAdmin, tokenAdmin } from "@/lib/admin";
import { wajibAdmin, wajibMasuk, wajibPemilik } from "@/lib/akun";
import {
  BELUM_LENGKAP,
  GAGAL,
  HASIL_TAYANG,
  SLUG_DIPAKAI,
  TANGGAL,
  UUID,
  WA_SALAH,
  acaraSiap,
  angka,
  bacaUndangan,
  centang,
  fotoBuangan,
  nomorWa,
  teks,
} from "@/lib/isian";
import { dbSaya, tokenSaya } from "@/lib/pengguna";
import { batasFotoTema } from "@/lib/batasFoto";
import { TANDA_KATALOG, ambilKatalog } from "@/lib/katalog";
import {
  fungsi,
  hapusBerkas,
  izinUnggah,
  panggil,
  mulaiSesi,
  tautanRahasia,
} from "@/lib/supabase";
import { PAKET_SUPABASE } from "@/lib/penyimpanan";
import { GAGAL_HAPUS, MILIK } from "@/lib/hakEdit";
import { NAMA_KOSONG } from "@/lib/kosong";
import { BANK, KELOMPOK_BANK } from "@/lib/bank";
import { bacaSosial } from "@/lib/sosial";
import { AGAMA } from "@/lib/kutipan";
import { TOPIK } from "@/lib/bantuan";
import { BINGKAI, KELOMPOK } from "@/lib/bingkai";
import { HURUF, TEMA } from "@/lib/tema";
import { PAKAI_YOUTUBE, idDariTautan } from "@/lib/youtube";

// Semua aksi mengembalikan { galat } atau { pesan }. Isian diperiksa di sini
// dan sekali lagi oleh aturan di database.

function selesai(pesan, katalog = false) {
  if (katalog) updateTag(TANDA_KATALOG);
  revalidatePath("/admin", "layout");
  revalidatePath("/user", "layout");
  return { pesan };
}

const ubah = (tabel, id, isi) =>
  dbAdmin(`${tabel}?id=eq.${encodeURIComponent(id)}`, {
    metode: "PATCH",
    isi,
  });
const berhasil = ({ data }) => Array.isArray(data) && data.length > 0;

/* Konten Instagram */

// Pasangan yang sudah menolak dari akunnya tidak bisa diubah dari sini
export async function catatIzinFeed(_, isi) {
  await wajibAdmin();
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await dbAdmin("rpc/atur_izin_feed", {
    metode: "POST",
    isi: { p_undangan: id, p_boleh: true },
  });
  if (data === "ditolak")
    return { galat: "Pasangan ini sudah memilih tidak mengizinkan." };
  return data === "ok" ? selesai("Izinnya tercatat.") : GAGAL;
}

/* Testimoni pelanggan */

export async function aturTestimoni(_, isi) {
  await wajibAdmin();
  const id = teks(isi, "id");
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id)) return GAGAL;
  if (tindakan === "hapus") {
    // Isi yang dihapus dikembalikan database, jadi fotonya ikut dibuang
    const hasil = await dbAdmin(`testimoni?id=eq.${id}`, { metode: "DELETE" });
    if (!berhasil(hasil)) return GAGAL;
    const { foto } = hasil.data[0];
    if (foto) await hapusBerkas("testimoni", [foto], await tokenAdmin());
    return selesai("Testimoni dihapus.", true);
  }
  if (["simpan", "lepas"].includes(tindakan)) {
    const disimpan = tindakan === "simpan";
    const hasil = await ubah("testimoni", id, { disimpan });
    if (!berhasil(hasil)) return GAGAL;
    return selesai(disimpan ? "Disimpan." : "Dilepas dari simpanan.");
  }
  const status = tindakan === "tampilkan" ? "tampil" : "tolak";
  const hasil = await ubah("testimoni", id, {
    status,
    diproses_pada: new Date().toISOString(),
  });
  if (!berhasil(hasil)) return GAGAL;
  return selesai(
    status === "tampil" ? "Tampil di halaman depan." : "Disembunyikan.",
    true,
  );
}

/* Unggahan */

const JENIS_FILE = {
  musik: {
    maks: 15 * 1024 * 1024,
    tipe: {
      "audio/mpeg": "mp3",
      "audio/mp3": "mp3",
      "audio/mp4": "m4a",
      "audio/x-m4a": "m4a",
      "audio/aac": "aac",
      "audio/ogg": "ogg",
    },
  },
  undangan: { maks: 3 * 1024 * 1024, tipe: { "image/jpeg": "jpg" } },
  // Logo bank, terpisah dari foto pelanggan
  logo: { maks: 1024 * 1024, tipe: { "image/jpeg": "jpg" } },
  profil: { maks: 1024 * 1024, tipe: { "image/jpeg": "jpg" } },
  bukti: { maks: 3 * 1024 * 1024, tipe: { "image/jpeg": "jpg" } },
  testimoni: { maks: 3 * 1024 * 1024, tipe: { "image/jpeg": "jpg" } },
};

export async function siapkanUnggahan({ wadah, tipe, ukuran }) {
  const { id, peran } = await wajibMasuk("/user");
  const token = await tokenSaya();
  if (wadah === "musik" && peran === "pengguna") return GAGAL;
  if (wadah === "logo" && peran !== "pemilik") return GAGAL;
  const aturan = Object.hasOwn(JENIS_FILE, wadah) ? JENIS_FILE[wadah] : null;
  const akhiran =
    aturan && Object.hasOwn(aturan.tipe, tipe) ? aturan.tipe[tipe] : null;
  if (!akhiran)
    return {
      galat: "Jenis file ini belum didukung. Pakai MP3, M4A, atau OGG.",
    };
  if (!(ukuran > 0 && ukuran <= aturan.maks))
    return {
      galat: `File terlalu besar. Maksimal ${aturan.maks / 1024 / 1024} MB.`,
    };
  // Selain foto dan lagu dari admin, semuanya masuk ke folder milik sendiri
  const umum =
    peran !== "pengguna" && ["undangan", "musik", "logo"].includes(wadah);
  const folder = umum ? "" : `${id}/`;
  const berkas = `${folder}${randomUUID()}.${akhiran}`;
  const url = await izinUnggah(wadah, berkas, token);
  return url ? { url, berkas } : { galat: "Unggahan belum bisa dimulai." };
}

/* Bantuan */

const KUNCI_BAWAAN = /^[a-z-]{2,40}$/;

// Pertanyaan bawaan baru punya baris di database setelah diubah admin
async function barisBantuan(isi) {
  const id = teks(isi, "id");
  const bawaan = teks(isi, "bawaan");
  const topik = teks(isi, "topik");
  if (id && !UUID.test(id)) return null;
  if (bawaan && !KUNCI_BAWAAN.test(bawaan)) return null;
  if (!TOPIK.includes(topik)) return null;
  if (id || !bawaan) return { id, bawaan, topik };
  const { data } = await dbAdmin(`bantuan?select=id&bawaan=eq.${bawaan}`);
  return data && { id: data[0]?.id, bawaan, topik };
}

export async function simpanKutipan(_, isi) {
  await wajibAdmin();
  const id = teks(isi, "id");
  const baris = {
    agama: teks(isi, "agama"),
    teks: teks(isi, "teks", 400),
    arab: teks(isi, "arab", 700),
    sumber: teks(isi, "sumber", 80),
    aktif: centang(isi, "aktif"),
  };
  if (!baris.teks) return { galat: "Isi kutipannya dulu." };
  if (!AGAMA.includes(baris.agama) || (id && !UUID.test(id))) return GAGAL;
  const hasil = id
    ? await ubah("kutipan", id, baris)
    : await dbAdmin("kutipan", { metode: "POST", isi: baris });
  return berhasil(hasil) ? selesai("Kutipan tersimpan.", true) : GAGAL;
}

export async function aturKutipan(_, isi) {
  await wajibAdmin();
  const id = teks(isi, "id");
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id)) return GAGAL;
  const hasil =
    tindakan === "hapus"
      ? await dbAdmin(`kutipan?id=eq.${id}`, { metode: "DELETE" })
      : await ubah("kutipan", id, { aktif: tindakan === "aktifkan" });
  if (hasil.galat || hasil.kode || (tindakan !== "hapus" && !berhasil(hasil)))
    return GAGAL;
  return selesai(
    tindakan === "hapus" ? "Kutipan dihapus." : "Tersimpan.",
    true,
  );
}

export async function simpanBantuan(_, isi) {
  await wajibAdmin();
  const b = await barisBantuan(isi);
  if (!b) return GAGAL;
  const baris = {
    topik: b.topik,
    tanya: teks(isi, "tanya", 160),
    jawab: teks(isi, "jawab", 4000).replace(/\r/g, ""),
    aktif: centang(isi, "aktif"),
  };
  if (!baris.tanya || !baris.jawab)
    return { galat: "Isi pertanyaan dan jawabannya." };
  const hasil = b.id
    ? await ubah("bantuan", b.id, baris)
    : await dbAdmin("bantuan", {
        metode: "POST",
        isi: { ...baris, bawaan: b.bawaan || null },
      });
  if (!berhasil(hasil)) return GAGAL;
  return selesai("Pertanyaan tersimpan.", true);
}

export async function aturBantuan(_, isi) {
  await wajibAdmin();
  const b = await barisBantuan(isi);
  const tindakan = teks(isi, "tindakan");
  if (!b || (!b.id && !b.bawaan)) return GAGAL;
  if (tindakan === "hapus") {
    if (!b.id) return GAGAL;
    const hasil = await dbAdmin(`bantuan?id=eq.${b.id}`, { metode: "DELETE" });
    return berhasil(hasil) ? selesai("Beres.", true) : GAGAL;
  }
  const aktif = tindakan === "aktifkan";
  const hasil = b.id
    ? await ubah("bantuan", b.id, { aktif })
    : await dbAdmin("bantuan", {
        metode: "POST",
        isi: { bawaan: b.bawaan, topik: b.topik, aktif },
      });
  if (!berhasil(hasil)) return GAGAL;
  return selesai(aktif ? "Ditampilkan." : "Disembunyikan.", true);
}

/* Musik */

export async function simpanLagu(_, isi) {
  const id = teks(isi, "id");
  const jenis =
    PAKAI_YOUTUBE && teks(isi, "jenis") !== "berkas" ? "youtube" : "berkas";
  const baris = {
    judul: teks(isi, "judul", 120),
    keterangan: teks(isi, "keterangan"),
    kelompok: teks(isi, "kelompok", 40) || "Lainnya",
    izin: teks(isi, "izin", 300),
    aktif: centang(isi, "aktif"),
    jenis,
    youtube_id: null,
    berkas: null,
  };
  if (!baris.judul) return { galat: "Judul lagu belum diisi." };
  if (jenis === "youtube") {
    baris.youtube_id = idDariTautan(teks(isi, "tautan", 300));
    if (!baris.youtube_id)
      return {
        galat:
          "Link YouTube belum benar. Salin dari tombol Bagikan di YouTube.",
      };
  } else {
    baris.berkas = teks(isi, "berkas");
    if (
      !/^([0-9a-f-]{36}\.(mp3|m4a|aac|ogg)|\/musik\/[a-z]+\.mp3)$/.test(
        baris.berkas,
      )
    )
      return { galat: "File lagunya belum diunggah." };
    if (!baris.izin)
      return { galat: "Tulis dulu dari mana izin memakai lagu ini." };
  }
  if (id && !UUID.test(id)) return GAGAL;
  const hasil = id
    ? await ubah("lagu", id, baris)
    : await dbAdmin("lagu", { metode: "POST", isi: baris });
  if (hasil.kode === "23505") return { galat: "Lagu YouTube ini sudah ada." };
  if (!berhasil(hasil)) return GAGAL;
  return selesai("Lagu tersimpan.", true);
}

export async function aturLagu(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  if (teks(isi, "tindakan") === "hapus") {
    const { data } = await dbAdmin("rpc/hapus_lagu", {
      metode: "POST",
      isi: { p_id: id },
    });
    if (data?.hasil === "arsip")
      return selesai(
        "Lagu dihapus dari pilihan. Yang masih memakainya tidak berubah.",
        true,
      );
    if (data?.hasil !== "hapus")
      return { galat: "Lagu belum terhapus. Coba lagi." };
    if (data.berkas && !data.berkas.startsWith("/"))
      await hapusBerkas("musik", [data.berkas], await tokenAdmin());
    return selesai("Lagu dihapus.", true);
  }
  if (teks(isi, "tindakan") === "pulihkan") {
    if (!berhasil(await ubah("lagu", id, { aktif: true, dihapus_pada: null })))
      return GAGAL;
    return selesai("Lagu dipulihkan.", true);
  }
  const aktif = teks(isi, "tindakan") === "aktifkan";
  if (!berhasil(await ubah("lagu", id, { aktif }))) return GAGAL;
  return selesai(aktif ? "Lagu diaktifkan." : "Lagu dinonaktifkan.", true);
}

// Bertanya ke YouTube apakah tiap lagu masih ada dan boleh diputar di web lain.
// "aman", "hilang", atau "ragu" (YouTube tidak menjawab, jangan dianggap hilang).
async function periksa({ id, youtube_id }) {
  try {
    const video = encodeURIComponent(
      `https://www.youtube.com/watch?v=${youtube_id}`,
    );
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${video}`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) },
    );
    if (res.ok) return [id, "aman"];
    return [id, [400, 401, 403, 404].includes(res.status) ? "hilang" : "ragu"];
  } catch {
    return [id, "ragu"];
  }
}

export async function periksaLagu() {
  const { data } = await dbAdmin(
    "lagu?select=id,youtube_id&jenis=eq.youtube&limit=200",
  );
  return Object.fromEntries(await Promise.all((data ?? []).map(periksa)));
}

/* Tema */

const WARNA = /^#[0-9a-f]{6}$/i;

const FOTO = /^[0-9a-f-]{36}\.jpg$/;
const buatId = (nama, cadangan) =>
  `${
    nama
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 28)
      .replace(/-$/, "") || cadangan
  }-${randomUUID().slice(0, 4)}`;
const salahSatu = (nilai, daftar) =>
  daftar.includes(nilai) ? nilai : daftar[0];

// Foto demo dari formulir. null berarti memakai foto bawaan desainnya.
function bacaFotoDemo(isi) {
  let m;
  try {
    m = JSON.parse(String(isi.get("foto_demo")));
  } catch {
    return null;
  }
  const satu = (f) =>
    FOTO.test(f?.url)
      ? {
          url: f.url,
          y: Math.min(100, Math.max(0, Math.round(Number(f.y) || 0))),
        }
      : null;
  const hasil = {
    wanita: satu(m?.wanita),
    pria: satu(m?.pria),
    galeri: (Array.isArray(m?.galeri) ? m.galeri : [])
      .slice(0, 5)
      .map(satu)
      .filter(Boolean),
  };
  return hasil.wanita || hasil.pria || hasil.galeri.length ? hasil : null;
}
const daftarDemo = (d) =>
  [d?.wanita, d?.pria, ...(d?.galeri ?? [])].filter(Boolean).map((f) => f.url);

export async function simpanTema(_, isi) {
  const id = teks(isi, "id");
  const lagu = teks(isi, "lagu_id");
  const foto = teks(isi, "foto");
  const bawaan = TEMA.some((t) => t.id === id);
  // Desain tema bawaan tidak bisa ditukar
  const desain = bawaan ? id : teks(isi, "desain");
  const baris = {
    desain,
    nama: teks(isi, "nama", 60),
    kategori: teks(isi, "kategori", 40),
    asal: teks(isi, "asal", 60),
    cerita: teks(isi, "cerita", 600),
    cocok: teks(isi, "cocok", 300),
    gelap: teks(isi, "gelap"),
    aksen: teks(isi, "aksen"),
    lagu_id: UUID.test(lagu) ? lagu : null,
    urutan: angka(isi, "urutan", 0, 9999) ?? 100,
    foto: FOTO.test(foto) ? foto : null,
    foto_y: angka(isi, "foto_y", 0, 100) ?? 30,
    foto_demo: bacaFotoDemo(isi),
    paket_id: teks(isi, "paket_id", 40),
    sampul: null,
  };
  if (!baris.nama || !baris.kategori)
    return { galat: "Nama dan jenis tema wajib diisi." };
  if (!baris.paket_id) return { galat: "Pilih paket temanya dulu." };
  if (!WARNA.test(baris.gelap) || !WARNA.test(baris.aksen))
    return { galat: "Pilih kedua warnanya dulu." };
  if (desain === "gambar") {
    const gambar = teks(isi, "sampul_gambar");
    const warna = teks(isi, "sampul_warna");
    if (!FOTO.test(gambar)) return { galat: "Unggah gambar sampulnya dulu." };
    if (!WARNA.test(warna)) return { galat: "Pilih warna tulisannya dulu." };
    baris.sampul = {
      gambar,
      warna,
      huruf: salahSatu(teks(isi, "sampul_huruf"), Object.keys(HURUF)),
      posisi: salahSatu(teks(isi, "sampul_posisi"), [
        "tengah",
        "atas",
        "bawah",
      ]),
      bingkai: salahSatu(teks(isi, "sampul_bingkai"), [
        "tanpa",
        "kotak",
        "lengkung",
        "bulat",
      ]),
    };
  } else if (!TEMA.some((t) => t.id === desain))
    return { galat: "Pilih susunan sampulnya dulu." };

  let buangan = [];
  if (id) {
    const lama = await dbAdmin(
      `tema?select=foto,sampul,foto_demo&id=eq.${encodeURIComponent(id)}`,
    );
    if (!lama.data?.length) return GAGAL;
    const dipakai = [
      baris.foto,
      baris.sampul?.gambar,
      ...daftarDemo(baris.foto_demo),
    ];
    buangan = [
      lama.data[0].foto,
      lama.data[0].sampul?.gambar,
      ...daftarDemo(lama.data[0].foto_demo),
    ].filter((f) => f && !dipakai.includes(f));
  }
  const hasil = id
    ? await ubah("tema", id, baris)
    : await dbAdmin("tema", {
        metode: "POST",
        isi: { ...baris, id: buatId(baris.nama, "tema") },
      });
  if (!berhasil(hasil)) return GAGAL;
  if (buangan.length)
    await hapusBerkas("undangan", buangan, await tokenAdmin());
  return selesai("Template tersimpan.", true);
}

export async function ubahJenis(_, isi) {
  const lama = teks(isi, "lama", 40);
  const baru = teks(isi, "baru", 40);
  if (!baru) return { galat: "Nama jenis belum diisi." };
  const hasil = await dbAdmin(`tema?kategori=eq.${encodeURIComponent(lama)}`, {
    metode: "PATCH",
    isi: { kategori: baru },
  });
  return berhasil(hasil) ? selesai("Nama jenis diubah.", true) : GAGAL;
}

const TINDAKAN_KATALOG = {
  aktifkan: { isi: () => ({ aktif: true }), pesan: "Diaktifkan." },
  nonaktifkan: { isi: () => ({ aktif: false }), pesan: "Dinonaktifkan." },
  hapus: {
    isi: () => ({ aktif: false, dihapus_pada: new Date().toISOString() }),
    pesan: "Dihapus. Masih bisa dipulihkan dari bagian bawah.",
  },
  pulihkan: {
    isi: () => ({ dihapus_pada: null }),
    pesan: "Dipulihkan. Aktifkan supaya tampil lagi di website.",
  },
};

// Dipakai tema dan kelas. Paling tidak satu harus tetap tampil di website.
async function aturKatalog(tabel, isi) {
  const id = teks(isi, "id");
  const nama = teks(isi, "tindakan");
  if (!Object.hasOwn(TINDAKAN_KATALOG, nama)) return GAGAL;
  if (nama === "hapus" || nama === "nonaktifkan") {
    const { data } = await dbAdmin(
      `${tabel}?select=id&aktif=is.true&dihapus_pada=is.null`,
    );
    if (!data) return GAGAL;
    if (data.length === 1 && data[0].id === id)
      return {
        galat: `Ini satu-satunya ${tabel} yang aktif, jadi harus tetap ada.`,
      };
  }
  const tindakan = TINDAKAN_KATALOG[nama];
  const hasil = await ubah(tabel, id, tindakan.isi());
  if (hasil.pesan === "kelas_dipakai")
    return {
      galat:
        "Masih ada tema di paket ini. Pindahkan temanya ke paket lain dulu.",
    };
  if (!berhasil(hasil)) return GAGAL;
  return selesai(tindakan.pesan, true);
}

export const aturTema = async (_, isi) => aturKatalog("tema", isi);

/* Kelas, promo, dan pengaturan, khusus pemilik */

export async function aturPaket(_, isi) {
  await wajibPemilik();
  return aturKatalog("paket", isi);
}

export async function simpanPaket(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  const tamu = teks(isi, "batas_tamu");
  const baris = {
    nama: teks(isi, "nama", 60),
    harga: angka(isi, "harga", 0, 100000000),
    ringkas: teks(isi, "ringkas", 400),
    batas_tamu: tamu ? angka(isi, "batas_tamu", 1, 100000) : null,
    batas_foto: angka(isi, "batas_foto", 1, 60),
    revisi: angka(isi, "revisi", 0, 50),
    masa_aktif_bulan: angka(isi, "masa_aktif_bulan", 1, 60),
    urutan: angka(isi, "urutan", 0, 9999) ?? 100,
    musik_amplop: centang(isi, "musik_amplop"),
    dibuatkan_admin: centang(isi, "dibuatkan_admin"),
    rekabooth: centang(isi, "rekabooth"),
    utama: centang(isi, "utama"),
  };
  if (!baris.nama) return { galat: "Nama paket belum diisi." };
  if (baris.harga === null)
    return { galat: "Harga ditulis angka saja, misalnya 99000." };
  if (tamu && !baris.batas_tamu)
    return {
      galat: "Batas tamu ditulis angka, atau kosongkan kalau tanpa batas.",
    };
  if (!baris.batas_foto || baris.revisi === null || !baris.masa_aktif_bulan)
    return { galat: "Jumlah foto, revisi, dan masa tayang ditulis angka." };

  let hasil;
  if (id) hasil = await ubah("paket", id, baris);
  else
    hasil = await dbAdmin("paket", {
      metode: "POST",
      isi: { ...baris, id: buatId(baris.nama, "paket") },
    });
  if (!berhasil(hasil)) return GAGAL;
  if (baris.utama)
    await dbAdmin(`paket?utama=is.true&id=neq.${hasil.data[0].id}`, {
      metode: "PATCH",
      isi: { utama: false },
    });
  return selesai(
    "Paket tersimpan. Pesanan lama tetap memakai harga lama.",
    true,
  );
}

export async function simpanPromo(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  if (id && !UUID.test(id)) return GAGAL;
  const jenis = salahSatu(teks(isi, "jenis"), ["persen", "potongan", "harga"]);
  const lingkup = salahSatu(teks(isi, "lingkup"), ["semua", "kelas", "tema"]);
  const batas = teks(isi, "kuota");
  const kode = teks(isi, "kode", 30).toUpperCase().replace(/\s/g, "");
  const baris = {
    nama: teks(isi, "nama", 40).replace(/^promo\s+/i, ""),
    jenis,
    nilai: angka(isi, "nilai", 1, 100000000),
    lingkup,
    sasaran: lingkup === "semua" ? [] : isi.getAll("sasaran").map(String),
    mulai: teks(isi, "mulai"),
    selesai: teks(isi, "selesai"),
    kode: kode || null,
    kuota: batas ? angka(isi, "kuota", 1, 1000000) : null,
    aktif: centang(isi, "aktif"),
  };
  if (!baris.nama) return { galat: "Nama promo belum diisi." };
  if (!baris.nilai) return { galat: "Besar promo ditulis angka saja." };
  if (jenis === "persen" && baris.nilai > 90)
    return { galat: "Potongan paling besar 90 persen." };
  if (jenis === "harga" && baris.nilai < 1000)
    return { galat: "Harga jadi paling kecil Rp1.000." };
  if (lingkup !== "semua" && !baris.sasaran.length)
    return { galat: `Pilih dulu ${lingkup} yang ikut promo.` };
  if (!TANGGAL.test(baris.mulai) || !TANGGAL.test(baris.selesai))
    return { galat: "Tanggal mulai dan selesai wajib diisi." };
  if (baris.selesai < baris.mulai)
    return { galat: "Tanggal selesai lebih awal daripada tanggal mulai." };
  if (kode && !/^[A-Z0-9]{3,20}$/.test(kode))
    return { galat: "Kode berisi 3 sampai 20 huruf atau angka." };
  if (batas && !baris.kuota)
    return { galat: "Batas pemakaian ditulis angka saja." };
  const hasil = id
    ? await ubah("promo", id, baris)
    : await dbAdmin("promo", { metode: "POST", isi: baris });
  if (hasil.kode === "23505")
    return { galat: "Kode itu sudah dipakai promo lain." };
  if (!berhasil(hasil)) return GAGAL;
  return selesai("Promo tersimpan.", true);
}

export async function aturPromo(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id)) return GAGAL;
  const hasil =
    tindakan === "hapus"
      ? await dbAdmin(`promo?id=eq.${id}`, { metode: "DELETE" })
      : await ubah("promo", id, { aktif: tindakan === "aktifkan" });
  if (!berhasil(hasil)) return GAGAL;
  return selesai("Beres.", true);
}

export async function simpanPengaturan(_, isi) {
  await wajibPemilik();
  const lagu = teks(isi, "lagu_bawaan_id");
  const wa = [1, 2].map((n) => nomorWa(teks(isi, `admin${n}_whatsapp`, 30)));
  if (wa.includes(null)) return WA_SALAH;
  const [instagram, tiktok] = ["instagram", "tiktok"].map((k) =>
    bacaSosial(k, teks(isi, k, 400)),
  );
  if (instagram === null || tiktok === null)
    return {
      galat: `Link ${instagram === null ? "Instagram" : "TikTok"} belum benar. Salin link profilnya, lalu tempel lagi.`,
    };
  const booth = angka(isi, "harga_booth", 0, 100000000);
  const suara = angka(isi, "harga_suara", 0, 100000000);
  const galeri = angka(isi, "harga_galeri", 0, 100000000);
  const blast = angka(isi, "harga_blast", 0, 1000000);
  if ([booth, suara, galeri, blast].includes(null))
    return { galat: "Harga tambahan ditulis angka saja." };
  const google = teks(isi, "google_client_id");
  if (google && !/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(google))
    return {
      galat:
        "Client ID Google belum benar. Akhirannya .apps.googleusercontent.com.",
    };
  const hasil = await ubah("pengaturan", "1", {
    persetujuan:
      teks(isi, "persetujuan") === "otomatis" ? "otomatis" : "manual",
    lagu_bawaan_id: UUID.test(lagu) ? lagu : null,
    admin1_nama: teks(isi, "admin1_nama", 30) || "Admin 1",
    admin1_whatsapp: wa[0],
    admin2_nama: teks(isi, "admin2_nama", 30) || "Admin 2",
    admin2_whatsapp: wa[1],
    cara_bayar: teks(isi, "cara_bayar", 500),
    google_client_id: google,
    harga_booth: booth,
    harga_suara: suara,
    harga_galeri: galeri,
    harga_blast: blast,
    instagram,
    tiktok,
  });
  if (!berhasil(hasil)) return GAGAL;
  return selesai("Pengaturan tersimpan.", true);
}

const bacaBank = async () =>
  (await dbAdmin("pengaturan?select=logo_bank,bank_atur&id=eq.1")).data?.[0];

// berkas null berarti logonya dihapus
export async function simpanLogoBank(bank, berkas) {
  await wajibPemilik();
  const atur = await bacaBank();
  const dikenal =
    bank === "qris" ||
    [...BANK, ...(atur?.bank_atur.tambah ?? [])].some((b) => b.id === bank);
  if (!atur || !dikenal || (berkas !== null && !FOTO.test(berkas)))
    return GAGAL;
  const { [bank]: lama, ...lainnya } = atur.logo_bank;
  const hasil = await ubah("pengaturan", "1", {
    logo_bank: berkas ? { ...lainnya, [bank]: berkas } : lainnya,
  });
  if (!berhasil(hasil)) return GAGAL;
  if (lama) await hapusBerkas("logo", [lama], await tokenAdmin());
  return selesai("Logo tersimpan.", true);
}

const MAKS_BANK = 60;

export async function tambahBank(nama, jenis, berkas) {
  await wajibPemilik();
  const tulis = String(nama ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
  if (!tulis) return { galat: "Nama bank belum diisi." };
  if (!KELOMPOK_BANK.some(([id]) => id === jenis)) return GAGAL;
  if (berkas !== null && !FOTO.test(berkas)) return GAGAL;
  const atur = await bacaBank();
  if (!atur) return GAGAL;
  const { tambah, sembunyi } = atur.bank_atur;
  const sama = (b) => b.nama.toLowerCase() === tulis.toLowerCase();
  const bawaan = BANK.find(sama);
  if (bawaan && sembunyi.includes(bawaan.id))
    return {
      galat: `${bawaan.nama} pernah dihapus. Kembalikan dari bagian bawah halaman.`,
    };
  if (bawaan || tambah.some(sama) || /^qris$/i.test(tulis))
    return { galat: `${tulis} sudah ada di daftar.` };
  if (tambah.length >= MAKS_BANK)
    return { galat: `Paling banyak ${MAKS_BANK} bank tambahan.` };
  const id = `x-${randomUUID().slice(0, 8)}`;
  const hasil = await ubah("pengaturan", "1", {
    bank_atur: { sembunyi, tambah: [...tambah, { id, nama: tulis, jenis }] },
    ...(berkas && { logo_bank: { ...atur.logo_bank, [id]: berkas } }),
  });
  return berhasil(hasil) ? selesai("Bank ditambahkan.", true) : GAGAL;
}

// Yang bawaan hanya disembunyikan bersama logonya, supaya bisa dikembalikan
export async function hapusBank(id) {
  await wajibPemilik();
  const atur = await bacaBank();
  if (!atur) return GAGAL;
  const { tambah, sembunyi } = atur.bank_atur;
  if (BANK.some((b) => b.id === id)) {
    const hasil = await ubah("pengaturan", "1", {
      bank_atur: { tambah, sembunyi: [...new Set([...sembunyi, id])] },
    });
    return berhasil(hasil) ? selesai("Dihapus dari daftar.", true) : GAGAL;
  }
  if (!tambah.some((b) => b.id === id)) return GAGAL;
  const { [id]: berkas, ...logo } = atur.logo_bank;
  const hasil = await ubah("pengaturan", "1", {
    bank_atur: { sembunyi, tambah: tambah.filter((b) => b.id !== id) },
    logo_bank: logo,
  });
  if (!berhasil(hasil)) return GAGAL;
  if (berkas) await hapusBerkas("logo", [berkas], await tokenAdmin());
  return selesai("Bank dihapus.", true);
}

export async function kembalikanBank(id) {
  await wajibPemilik();
  const atur = await bacaBank();
  if (!atur) return GAGAL;
  const { tambah, sembunyi } = atur.bank_atur;
  const hasil = await ubah("pengaturan", "1", {
    bank_atur: { tambah, sembunyi: sembunyi.filter((b) => b !== id) },
  });
  return berhasil(hasil) ? selesai("Dikembalikan.", true) : GAGAL;
}

/* Rekening dan bukti bayar */

export async function simpanRekening(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  const qris = teks(isi, "jenis") === "qris";
  const gambar = teks(isi, "gambar");
  const baris = {
    jenis: qris ? "qris" : "bank",
    nama: teks(isi, "nama", 40) || (qris ? "QRIS" : ""),
    nomor: qris ? "" : teks(isi, "nomor", 40),
    atas_nama: teks(isi, "atas_nama", 80),
    gambar: qris && FOTO.test(gambar) ? gambar : null,
  };
  if (qris && !baris.gambar) return { galat: "Unggah gambar QRIS dulu." };
  if (!qris && (!baris.nama || !baris.nomor || !baris.atas_nama))
    return { galat: "Isi nama bank, nomor rekening, dan atas nama." };
  if (id && !UUID.test(id)) return GAGAL;
  const hasil = id
    ? await ubah("rekening", id, baris)
    : await dbAdmin("rekening", { metode: "POST", isi: baris });
  return berhasil(hasil) ? selesai("Tersimpan.") : GAGAL;
}

export async function aturRekening(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  if (teks(isi, "tindakan") === "hapus") {
    const hasil = await dbAdmin(`rekening?id=eq.${id}`, { metode: "DELETE" });
    if (!berhasil(hasil)) return GAGAL;
    const { gambar } = hasil.data[0];
    if (gambar) await hapusBerkas("undangan", [gambar], await tokenAdmin());
    return selesai("Dihapus.");
  }
  const aktif = teks(isi, "tindakan") === "aktifkan";
  if (!berhasil(await ubah("rekening", id, { aktif }))) return GAGAL;
  return selesai(aktif ? "Diaktifkan." : "Dinonaktifkan.");
}

export async function prosesBukti(_, isi) {
  const id = teks(isi, "id");
  const terima = teks(isi, "tindakan") === "terima";
  const alasan = teks(isi, "alasan", 300);
  if (!UUID.test(id)) return GAGAL;
  if (!terima && !alasan)
    return { galat: "Tulis alasannya, supaya pelanggan tahu." };
  const { data } = await dbAdmin("rpc/proses_bukti", {
    metode: "POST",
    isi: { p_id: id, p_terima: terima, p_alasan: terima ? "" : alasan },
  });
  if (data !== "ok") return { galat: "Bukti ini sudah pernah diproses." };
  return selesai(
    terima
      ? "Pembayaran diterima."
      : "Bukti ditolak. Pelanggan bisa kirim lagi.",
    true,
  );
}

/* Template RekaBooth */

export async function simpanBingkai(_, isi) {
  const id = teks(isi, "id");
  const bawaan = BINGKAI.some((b) => b.id === id);
  const desain = bawaan ? id : teks(isi, "desain");
  const gambar = teks(isi, "gambar");
  const baris = {
    desain,
    nama: teks(isi, "nama", 40),
    kelompok: salahSatu(teks(isi, "kelompok"), Object.keys(KELOMPOK)),
    latar: teks(isi, "latar"),
    tinta: teks(isi, "tinta"),
    huruf: salahSatu(teks(isi, "huruf"), Object.keys(HURUF)),
    gambar: desain === "gambar" && FOTO.test(gambar) ? gambar : null,
    urutan: angka(isi, "urutan", 0, 9999) ?? 100,
  };
  if (!baris.nama) return { galat: "Nama template belum diisi." };
  if (!WARNA.test(baris.latar) || !WARNA.test(baris.tinta))
    return { galat: "Pilih kedua warnanya dulu." };
  if (
    desain === "gambar" ? !baris.gambar : !BINGKAI.some((b) => b.id === desain)
  )
    return { galat: "Unggah gambar bingkainya dulu." };
  const hasil = id
    ? await ubah("bingkai", id, baris)
    : await dbAdmin("bingkai", {
        metode: "POST",
        isi: { ...baris, id: buatId(baris.nama, "bingkai") },
      });
  return berhasil(hasil) ? selesai("Template tersimpan.", true) : GAGAL;
}

export const aturBingkai = async (_, isi) => aturKatalog("bingkai", isi);

/* Pesanan */

// Data pemesan dan harga dari Studio. Namanya boleh menyusul.
function bacaPemesan(isi) {
  const whatsapp = nomorWa(teks(isi, "whatsapp", 30));
  if (whatsapp === null) return WA_SALAH;
  const email = teks(isi, "email", 254).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { galat: "Email pemesan belum benar." };
  const harga = teks(isi, "harga") && angka(isi, "harga", 0, 100000000);
  if (harga === null) return { galat: "Harga ditulis angka saja." };
  return {
    p: {
      nama:
        teks(isi, "nama", 80) ||
        `${teks(isi, "wanita", 20) || NAMA_KOSONG.wanita} & ${teks(isi, "pria", 20) || NAMA_KOSONG.pria}`,
      email,
      whatsapp,
      catatan: teks(isi, "catatan", 2000),
      // Kosong berarti harga kelasnya, dipotong promo kalau ada
      harga,
      lunas: centang(isi, "lunas") ? "ya" : "",
      metode: teks(isi, "metode", 60),
    },
  };
}

// Halaman Studio. Tanpa id berarti pesanan dan undangannya baru dibuat
// sekarang. id ikut dikembalikan supaya tidak dibuat dua kali.
export async function simpanStudioAdmin(isi) {
  await wajibAdmin();
  let id = teks(isi, "id");
  const { p, galat: salah } = bacaPemesan(isi);
  if (salah) return { galat: salah };
  if (!id) {
    const batas = batasFotoTema(await ambilKatalog(), teks(isi, "tema_id"));
    isi.set("slug", "baru");
    const { baris, galat } = bacaUndangan(isi, batas);
    if (galat) return { galat };
    const { data } = await dbAdmin("rpc/buat_pesanan", {
      metode: "POST",
      isi: {
        p: {
          ...p,
          tema_id: baris.tema_id,
          wanita: baris.wanita,
          pria: baris.pria,
          tanggal: baris.tanggal_acara,
        },
      },
    });
    if (!data)
      return { galat: "Undangan belum dibuat. Periksa isian, lalu coba lagi." };
    id = data;
    const baru = await dbAdmin(`undangan?select=slug,lagu_id&id=eq.${id}`);
    if (!baru.data?.length) return { ...GAGAL, id };
    isi.set("id", id);
    isi.set("slug", baru.data[0].slug);
    if (teks(isi, "lagu_id") === "ikut")
      isi.set("lagu_id", baru.data[0].lagu_id ?? "");
  } else if (UUID.test(id)) {
    const { data } = await dbAdmin("rpc/atur_pemesan", {
      metode: "POST",
      isi: { p_undangan: id, p },
    });
    if (data !== "ok") return GAGAL;
  }
  const hasil = await simpanUndangan(null, isi);
  if (hasil.galat) return { galat: hasil.galat, id };
  // Begitu namanya diisi, alamat undangannya dibuat ulang oleh database
  const kini = await dbAdmin(`undangan?select=slug&id=eq.${id}`);
  return {
    pesan: "Draf tersimpan.",
    id,
    slug: kini.data?.[0]?.slug ?? teks(isi, "slug", 60),
  };
}

const TINDAKAN_PESANAN = {
  dikerjakan: "Pesanan ditandai sedang dikerjakan.",
  selesai: "Pesanan ditandai selesai.",
  batal: "Pesanan dibatalkan.",
  buka: "Pesanan dibuka lagi.",
};

export async function aturPesanan(_, isi) {
  const id = teks(isi, "id");
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id)) return GAGAL;
  if (tindakan === "lunas") {
    const { data } = await dbAdmin("rpc/catat_lunas", {
      metode: "POST",
      isi: {
        p_id: id,
        p_metode: teks(isi, "metode", 60),
        p_jumlah: angka(isi, "jumlah", 0, 100000000),
      },
    });
    if (data === "berubah")
      return {
        galat: "Totalnya baru saja berubah. Muat ulang halaman ini, lalu cek.",
      };
    if (data !== "ok") return GAGAL;
    return selesai("Pembayaran dicatat.");
  }
  if (tindakan === "revisi") {
    const { data } = await dbAdmin(
      `pesanan?select=revisi_terpakai&id=eq.${id}`,
    );
    if (!data?.length) return GAGAL;
    const hasil = await ubah("pesanan", id, {
      status: "revisi",
      revisi_terpakai: data[0].revisi_terpakai + 1,
    });
    return berhasil(hasil) ? selesai("Revisi dicatat.") : GAGAL;
  }
  if (!Object.hasOwn(TINDAKAN_PESANAN, tindakan)) return GAGAL;
  // Pesanan batal yang belum dibayar kembali ke tahap bayar
  const status = tindakan === "buka" ? "menunggu_bayar" : tindakan;
  if (!berhasil(await ubah("pesanan", id, { status }))) return GAGAL;
  if (tindakan === "batal")
    await dbAdmin(`undangan?pesanan_id=eq.${id}`, {
      metode: "PATCH",
      isi: { status: "nonaktif" },
    });
  return selesai(TINDAKAN_PESANAN[tindakan]);
}

export async function invoiceTerkirim(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const hasil = await ubah("pesanan", id, {
    invoice_dikirim_pada: new Date().toISOString(),
  });
  return berhasil(hasil) ? selesai("Invoice ditandai terkirim.") : GAGAL;
}

export async function ubahHarga(_, isi) {
  const id = teks(isi, "id");
  // Dikosongkan berarti kembali ke harga normal
  const tulis = teks(isi, "harga");
  const harga = angka(isi, "harga", 0, 100000000);
  if (!UUID.test(id)) return GAGAL;
  if (tulis && harga === null)
    return { galat: "Harga ditulis angka saja, misalnya 75000." };
  const { data } = await dbAdmin("rpc/atur_harga_khusus", {
    metode: "POST",
    isi: {
      p_pesanan: id,
      p_harga: tulis ? harga : null,
      p_alasan: teks(isi, "alasan"),
    },
  });
  if (data === "dicek")
    return { galat: "Bukti bayarnya masih perlu dicek. Selesaikan itu dulu." };
  if (data !== "ok")
    return { galat: "Harga pesanan yang sudah lunas tidak bisa diubah." };
  return selesai("Harga diubah. Invoice ikut berubah.");
}

export async function simpanCatatan(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const hasil = await ubah("pesanan", id, {
    catatan: teks(isi, "catatan", 2000),
  });
  return berhasil(hasil) ? selesai("Catatan tersimpan.") : GAGAL;
}

export async function hapusPesanan(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await dbAdmin(`undangan?select=isi&pesanan_id=eq.${id}`);
  const hasil = await dbAdmin(`pesanan?id=eq.${id}&lunas_pada=is.null`, {
    metode: "DELETE",
  });
  if (!berhasil(hasil))
    return { galat: "Pesanan yang sudah lunas tidak bisa dihapus." };
  const foto = fotoBuangan(data?.[0]?.isi, null);
  if (foto.length) await hapusBerkas("undangan", foto, await tokenAdmin());
  revalidatePath("/admin", "layout");
  redirect("/admin/pesanan");
}

/* Undangan */

async function simpanUndangan(_, isi) {
  await wajibAdmin();
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const lama = await dbAdmin(
    `undangan?select=isi,tema_id,pesanan(batas_foto,lunas_pada)&id=eq.${id}`,
  );
  if (!lama.data?.length) return GAGAL;
  const { baris, galat } = bacaUndangan(
    isi,
    batasFotoTema(await ambilKatalog(), teks(isi, "tema_id"), lama.data[0]),
  );
  if (galat) return { galat };
  const hasil = await ubah("undangan", id, baris);
  if (hasil.pesan === "belum_lengkap") return BELUM_LENGKAP;
  if (MILIK[hasil.pesan]) return MILIK[hasil.pesan];
  if (hasil.kode === "23505") return SLUG_DIPAKAI;
  if (!berhasil(hasil)) return GAGAL;
  // Foto yang diganti dibuang supaya penyimpanan tidak penuh
  const buangan = fotoBuangan(lama.data[0].isi, baris.isi);
  if (buangan.length)
    await hapusBerkas("undangan", buangan, await tokenAdmin());
  return selesai("Undangan tersimpan.");
}

// Yang belum dibayar: hanya buatan admin. Yang sudah dibayar: hanya admin
// utama, dan harus dinonaktifkan dulu. Berkasnya dihapus fungsi bersih-berkas.
export async function hapusUndangan(_, isi) {
  await wajibAdmin();
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await dbAdmin("rpc/hapus_undangan", {
    metode: "POST",
    isi: { p_id: id },
  });
  if (data !== "ok") return GAGAL_HAPUS[data] ?? GAGAL;
  revalidatePath("/admin", "layout");
  redirect("/admin/undangan");
}

export async function aturUndangan(_, isi) {
  const id = teks(isi, "id");
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await dbAdmin(
    `undangan?select=isi,berakhir_pada&id=eq.${id}`,
  );
  if (!data?.length) return GAGAL;

  if (tindakan === "ajukan" || tindakan === "setujui") {
    const { acara, tempat } = data[0].isi;
    if (!acaraSiap(acara).length || !tempat?.nama)
      return { galat: "Isi jam acara dan nama tempat, lalu simpan dulu." };
    const hasil = await dbAdmin("rpc/ajukan_tayang", {
      metode: "POST",
      isi: { p_undangan: id, p_setujui: tindakan === "setujui" },
    });
    const kabar = HASIL_TAYANG[hasil.data] ?? GAGAL;
    return kabar.pesan ? selesai(kabar.pesan, true) : kabar;
  }
  if (tindakan === "nonaktifkan") {
    if (
      !berhasil(
        await ubah("undangan", id, {
          status: "nonaktif",
          dimatikan_sendiri: false,
        }),
      )
    )
      return GAGAL;
    return selesai("Undangan dinonaktifkan. Tamu tidak bisa membukanya.");
  }
  if (tindakan === "perpanjang") {
    const bulan = angka(isi, "bulan", 1, 24);
    if (!bulan || !data[0].berakhir_pada) return GAGAL;
    const akhir = new Date(
      Math.max(Date.now(), Date.parse(data[0].berakhir_pada)),
    );
    akhir.setUTCMonth(akhir.getUTCMonth() + bulan);
    const hasil = await ubah("undangan", id, {
      berakhir_pada: akhir.toISOString(),
    });
    return berhasil(hasil)
      ? selesai(`Masa tayang ditambah ${bulan} bulan.`)
      : GAGAL;
  }
  return GAGAL;
}

export async function hapusUcapan(_, isi) {
  const id = angka(isi, "id", 1, Number.MAX_SAFE_INTEGER);
  if (!id) return GAGAL;
  const hasil = await dbAdmin(`ucapan?id=eq.${id}`, { metode: "DELETE" });
  return berhasil(hasil) ? selesai("Ucapan dihapus.") : GAGAL;
}

/* Profil sendiri */

export async function simpanProfil(_, isi) {
  const { id } = await wajibMasuk("/user");
  const nama = teks(isi, "nama", 60);
  const foto = teks(isi, "foto", 90);
  if (!nama) return { galat: "Nama belum diisi." };
  if (foto && !(foto.startsWith(`${id}/`) && FOTO.test(foto.split("/")[1])))
    return GAGAL;
  const lama = await dbSaya(`profiles?select=foto&id=eq.${id}`);
  // Hanya kolom ini yang boleh dibaca balik, jadi disebut satu per satu
  const hasil = await dbSaya(`profiles?id=eq.${id}&select=id,foto`, {
    metode: "PATCH",
    isi: { display_name: nama, foto: foto || null },
  });
  if (!berhasil(hasil)) return GAGAL;
  const fotoLama = lama.data?.[0]?.foto;
  if (fotoLama && fotoLama !== foto)
    await hapusBerkas("profil", [fotoLama], await tokenSaya());
  return selesai("Profil tersimpan.");
}

// Kata sandi lama diminta lagi, supaya orang yang menemukan laptop terbuka
// tidak bisa mengambil alih akunnya. Perangkat lain otomatis keluar.
export async function ubahSandi(_, isi) {
  const { email } = await wajibMasuk("/user");
  const lama = String(isi.get("lama") ?? "");
  const baru = String(isi.get("baru") ?? "");
  if (baru.length < 8) return { galat: "Kata sandi baru minimal 8 karakter." };
  if (baru !== String(isi.get("ulang") ?? ""))
    return { galat: "Kata sandi baru dan ulangannya belum sama." };
  const masuk = await panggil("/token?grant_type=password", {
    isi: { email, password: lama },
  });
  if (masuk.galat)
    return {
      galat:
        masuk.kode === "invalid_credentials"
          ? "Kata sandi lama salah."
          : masuk.galat,
    };
  const token = masuk.data.access_token;
  const { galat } = await panggil("/user", {
    metode: "PUT",
    token,
    isi: { password: baru },
  });
  if (galat) {
    await panggil("/logout?scope=local", { token });
    return { galat };
  }
  await panggil("/logout?scope=others", { token });
  mulaiSesi(await cookies(), masuk.data);
  return { pesan: "Kata sandi diganti. Perangkat lain sudah dikeluarkan." };
}

/* Tim admin, khusus pemilik */

const GALAT_TIM = {
  ditolak: "Hanya admin utama yang bisa mengatur tim.",
  sandi_pendek: "Kata sandi harus 8 sampai 72 karakter.",
  weak_password: "Kata sandi terlalu mudah ditebak. Coba yang lebih panjang.",
  email_address_invalid: "Alamat email tidak bisa dipakai. Periksa lagi.",
  jaringan: "Server akun tidak menjawab. Coba lagi.",
  pemilik: "Akun admin utama tidak bisa diubah dari sini.",
  tidak_ada: "Admin itu tidak ditemukan.",
  sudah_admin: "Akun itu sudah menjadi admin.",
  belum_aktif: "Akun itu belum mengonfirmasi emailnya atau dinonaktifkan.",
};
const galatTim = (kode) => ({ galat: GALAT_TIM[kode] ?? GAGAL.galat });

export async function tambahAdmin(_, isi) {
  await wajibPemilik();
  const nama = teks(isi, "nama", 60);
  const email = teks(isi, "email", 254).toLowerCase();
  const sandi = String(isi.get("sandi") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { galat: "Tulis email lengkap, misalnya nama@gmail.com." };

  // Email yang sudah punya akun Reka cukup diangkat, kata sandinya tetap
  const { data: ada } = await dbAdmin(
    `profiles?select=id&email=eq.${encodeURIComponent(email)}`,
  );
  if (!ada) return GAGAL;
  if (ada.length) {
    if (!centang(isi, "angkat"))
      return {
        galat:
          "Email ini sudah punya akun. Centang pilihan di bawah untuk menjadikannya admin.",
        sudahAda: true,
      };
    const { data } = await dbAdmin("rpc/atur_tim", {
      metode: "POST",
      isi: { p_user: ada[0].id, p_tindakan: "angkat" },
    });
    return data === "ok"
      ? selesai("Akun itu sekarang menjadi admin.")
      : galatTim(data);
  }
  if (!nama) return { galat: "Nama belum diisi." };
  const hasil = await fungsi(
    "kelola-tim",
    { tindakan: "buat", nama, email, sandi },
    await tokenAdmin(),
  );
  return hasil.ok ? selesai("Akun admin dibuat.") : galatTim(hasil.kode);
}

export async function sandiAdmin(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const hasil = await fungsi(
    "kelola-tim",
    { tindakan: "sandi", id, sandi: String(isi.get("sandi") ?? "") },
    await tokenAdmin(),
  );
  return hasil.ok ? selesai("Kata sandi diganti.") : galatTim(hasil.kode);
}

const TINDAKAN_TIM = {
  aktifkan: ["aktifkan", "Admin diaktifkan."],
  nonaktifkan: ["nonaktifkan", "Admin dinonaktifkan."],
  hapus: ["cabut", "Akses adminnya dicabut."],
};

export async function aturTim(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  const nama = teks(isi, "tindakan");
  if (!UUID.test(id) || !Object.hasOwn(TINDAKAN_TIM, nama)) return GAGAL;
  const [tindakan, pesan] = TINDAKAN_TIM[nama];
  const { data } = await dbAdmin("rpc/atur_tim", {
    metode: "POST",
    isi: { p_user: id, p_tindakan: tindakan },
  });
  return data === "ok" ? selesai(pesan) : galatTim(data);
}

/* Notifikasi di perangkat admin */

const GALAT_NOTIF = {
  belum_pasang: "Nyalakan dulu notifikasinya di perangkat ini.",
  sering: "Sudah lima kali dicoba. Tunggu 10 menit, lalu coba lagi.",
};
const rpcNotif = async (nama, isi) =>
  (await dbAdmin(`rpc/${nama}`, { metode: "POST", isi })).data;

export async function kunciNotif() {
  await wajibAdmin();
  return (await rpcNotif("notif_saya"))?.kunci ?? null;
}

export async function pasangNotif(l) {
  await wajibAdmin();
  const hasil = await rpcNotif("notif_pasang", {
    p_alamat: String(l?.alamat ?? ""),
    p_p256dh: String(l?.p256dh ?? ""),
    p_auth: String(l?.auth ?? ""),
  });
  return hasil === "ok" ? { pesan: "Menyala." } : GAGAL;
}

export async function cabutNotif(alamat) {
  await wajibAdmin();
  await rpcNotif("notif_cabut", { p_alamat: String(alamat ?? "") });
}

export async function cobaNotif() {
  await wajibAdmin();
  const hasil = await rpcNotif("notif_coba");
  return hasil === "ok"
    ? { pesan: "Dikirim. Biasanya muncul dalam beberapa detik." }
    : { galat: GALAT_NOTIF[hasil] ?? GAGAL.galat };
}

// Tanpa hapus berarti hanya ditandai sudah dibaca. semua: sampai nomor id itu.
export async function tandaiNotif({ id, hapus = false, semua = false } = {}) {
  await wajibAdmin();
  if (!Number.isSafeInteger(id) || id < 1) return GAGAL;
  const { data } = await rpcNotif("notif_tandai", {
    p_id: id,
    p_hapus: hapus === true,
    p_semua: semua === true,
  });
  if (data !== "ok") return GAGAL;
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/* Penyimpanan, khusus pemilik */

export async function tandaiPaketSupabase(_, isi) {
  await wajibPemilik();
  const paket = teks(isi, "paket");
  if (!Object.hasOwn(PAKET_SUPABASE, paket)) return GAGAL;
  const { data } = await dbAdmin("rpc/atur_paket_layanan", {
    metode: "POST",
    isi: { p_paket: paket },
  });
  if (!data) return GAGAL;
  return selesai(`Batasnya sekarang mengikuti ${PAKET_SUPABASE[paket].nama}.`);
}

/* Cadangan database, khusus pemilik */

const cadangan = async (isi) =>
  fungsi("cadangan", isi, await tokenAdmin(), 60000);

export async function cadangkanSekarang() {
  await wajibPemilik();
  const hasil = await cadangan({ tindakan: "sekarang" });
  if (!hasil?.ok) return GAGAL;
  return selesai(
    hasil.sama
      ? "Tidak ada yang berubah sejak cadangan terakhir."
      : "Cadangan tersimpan.",
  );
}

export async function unduhCadangan(id) {
  await wajibPemilik();
  if (!UUID.test(String(id))) return GAGAL;
  const { data } = await dbAdmin(`cadangan?select=berkas&id=eq.${id}`);
  const berkas = data?.[0]?.berkas;
  if (!berkas) return GAGAL;
  const { [berkas]: alamat } = await tautanRahasia(
    "cadangan",
    [berkas],
    await tokenAdmin(),
  );
  if (!alamat) return GAGAL;
  await dbAdmin("rpc/cadangan_diunduh", { metode: "POST", isi: { p_id: id } });
  revalidatePath("/admin/cadangan");
  return { alamat: `${alamat}&download=${encodeURIComponent(berkas)}` };
}

export async function pulihkanCadangan(_, isi) {
  await wajibPemilik();
  const id = teks(isi, "id");
  const mode = teks(isi, "mode");
  if (!UUID.test(id) || !["hilang", "timpa"].includes(mode)) return GAGAL;
  const hasil = await cadangan({ tindakan: "pulih", id, mode });
  if (!hasil?.ok) return GAGAL;
  const kembali = Object.values(hasil.rinci ?? {}).reduce(
    (n, t) => n + t.kembali,
    0,
  );
  const gagal = hasil.gagal
    ? ` ${hasil.gagal} data tidak bisa kembali, biasanya karena akunnya sudah dihapus.`
    : "";
  return selesai(
    kembali
      ? `${kembali} data dikembalikan.${gagal}`
      : `Tidak ada yang perlu dikembalikan.${gagal}`,
    true,
  );
}
