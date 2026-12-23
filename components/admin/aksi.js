"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UUID, dbAdmin, tokenAdmin } from "@/lib/admin";
import { wajibAdmin, wajibPemilik } from "@/lib/akun";
import { TANDA_KATALOG } from "@/lib/katalog";
import { hapusBerkas, izinUnggah, panggil, simpanSesi } from "@/lib/supabase";
import { HURUF, TEMA } from "@/lib/tema";
import { idDariTautan } from "@/lib/youtube";

// Semua aksi mengembalikan { galat } atau { pesan }. Isian diperiksa di sini
// dan sekali lagi oleh aturan di database.

const teks = (isi, nama, maks = 200) =>
  String(isi.get(nama) ?? "")
    .trim()
    .slice(0, maks);
const angka = (isi, nama, min, maks) => {
  const n = Number(teks(isi, nama));
  return Number.isInteger(n) && n >= min && n <= maks ? n : null;
};
const centang = (isi, nama) => isi.get(nama) === "ya";

const GAGAL = { galat: "Belum tersimpan. Coba lagi." };

function selesai(pesan, katalog = false) {
  if (katalog) updateTag(TANDA_KATALOG);
  revalidatePath("/admin", "layout");
  return { pesan };
}

// 0812-3456-7890 menjadi 6281234567890. null berarti nomornya salah.
function nomorWa(nilai) {
  const angkaSaja = nilai.replace(/\D/g, "").replace(/^0/, "62");
  if (!angkaSaja) return "";
  return /^62\d{8,13}$/.test(angkaSaja) ? angkaSaja : null;
}
const WA_SALAH = {
  galat: "Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.",
};

const ubah = (tabel, id, isi) =>
  dbAdmin(`${tabel}?id=eq.${encodeURIComponent(id)}`, {
    metode: "PATCH",
    isi,
  });
const berhasil = ({ data }) => Array.isArray(data) && data.length > 0;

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
  profil: { maks: 1024 * 1024, tipe: { "image/jpeg": "jpg" } },
};

export async function siapkanUnggahan({ wadah, tipe, ukuran }) {
  const { id } = await wajibAdmin();
  const token = await tokenAdmin();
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
  // Foto profil hanya boleh masuk ke folder milik sendiri
  const folder = wadah === "profil" ? `${id}/` : "";
  const berkas = `${folder}${randomUUID()}.${akhiran}`;
  const url = await izinUnggah(wadah, berkas, token);
  return url ? { url, berkas } : { galat: "Unggahan belum bisa dimulai." };
}

/* Musik */

export async function simpanLagu(_, isi) {
  const id = teks(isi, "id");
  const jenis = teks(isi, "jenis") === "berkas" ? "berkas" : "youtube";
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
    const hasil = await dbAdmin(`lagu?id=eq.${id}`, { metode: "DELETE" });
    if (!berhasil(hasil)) return { galat: "Lagu belum terhapus. Coba lagi." };
    const { berkas } = hasil.data[0];
    if (berkas && !berkas.startsWith("/"))
      await hapusBerkas("musik", [berkas], await tokenAdmin());
    return selesai("Lagu dihapus.", true);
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
    sampul: null,
  };
  if (!baris.nama || !baris.kategori)
    return { galat: "Nama dan jenis tema wajib diisi." };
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
      `tema?select=foto,sampul&id=eq.${encodeURIComponent(id)}`,
    );
    if (!lama.data?.length) return GAGAL;
    buangan = [lama.data[0].foto, lama.data[0].sampul?.gambar].filter(
      (f) => f && f !== baris.foto && f !== baris.sampul?.gambar,
    );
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

// Dipakai tema dan paket. Paling tidak satu harus tetap tampil di website.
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
  if (!berhasil(await ubah(tabel, id, tindakan.isi()))) return GAGAL;
  return selesai(tindakan.pesan, true);
}

export const aturTema = async (_, isi) => aturKatalog("tema", isi);

/* Paket dan pengaturan, khusus pemilik */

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

export async function simpanPengaturan(_, isi) {
  await wajibPemilik();
  const lagu = teks(isi, "lagu_bawaan_id");
  const wa = [1, 2].map((n) => nomorWa(teks(isi, `admin${n}_whatsapp`, 30)));
  if (wa.includes(null)) return WA_SALAH;
  const hasil = await ubah("pengaturan", "1", {
    persetujuan:
      teks(isi, "persetujuan") === "otomatis" ? "otomatis" : "manual",
    lagu_bawaan_id: UUID.test(lagu) ? lagu : null,
    admin1_nama: teks(isi, "admin1_nama", 30) || "Admin 1",
    admin1_whatsapp: wa[0],
    admin2_nama: teks(isi, "admin2_nama", 30) || "Admin 2",
    admin2_whatsapp: wa[1],
    cara_bayar: teks(isi, "cara_bayar", 500),
  });
  if (!berhasil(hasil)) return GAGAL;
  return selesai("Pengaturan tersimpan.", true);
}

/* Pesanan */

const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

export async function buatPesanan(_, isi) {
  const wa = nomorWa(teks(isi, "whatsapp", 30));
  if (wa === null) return WA_SALAH;
  const email = teks(isi, "email", 254).toLowerCase();
  const p = {
    nama: teks(isi, "nama", 80),
    email,
    whatsapp: wa,
    paket_id: teks(isi, "paket_id"),
    harga: angka(isi, "harga", 0, 100000000),
    tema_id: teks(isi, "tema_id"),
    wanita: teks(isi, "wanita", 20),
    pria: teks(isi, "pria", 20),
    tanggal: teks(isi, "tanggal"),
    catatan: teks(isi, "catatan", 2000),
    lunas: centang(isi, "lunas") ? "ya" : "",
    metode: teks(isi, "metode", 60),
  };
  if (!p.nama) return { galat: "Nama pemesan belum diisi." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { galat: "Email pemesan belum benar." };
  if (!p.wanita || !p.pria)
    return { galat: "Nama panggilan kedua mempelai wajib diisi." };
  if (!TANGGAL.test(p.tanggal)) return { galat: "Tanggal acara belum diisi." };
  if (p.harga === null) return { galat: "Harga ditulis angka saja." };
  const { data } = await dbAdmin("rpc/buat_pesanan", {
    metode: "POST",
    isi: { p },
  });
  if (!data)
    return { galat: "Pesanan belum dibuat. Periksa isian, lalu coba lagi." };
  revalidatePath("/admin", "layout");
  redirect(`/admin/undangan/${data}`);
}

const TINDAKAN_PESANAN = {
  dikerjakan: "Pesanan ditandai sedang dikerjakan.",
  selesai: "Pesanan ditandai selesai.",
  batal: "Pesanan dibatalkan.",
};

export async function aturPesanan(_, isi) {
  const id = teks(isi, "id");
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id)) return GAGAL;
  if (tindakan === "lunas") {
    const hasil = await dbAdmin(`pesanan?id=eq.${id}&lunas_pada=is.null`, {
      metode: "PATCH",
      isi: {
        lunas_pada: new Date().toISOString(),
        metode_bayar: teks(isi, "metode", 60),
      },
    });
    if (!berhasil(hasil)) return GAGAL;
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
  if (!berhasil(await ubah("pesanan", id, { status: tindakan }))) return GAGAL;
  if (tindakan === "batal")
    await dbAdmin(`undangan?pesanan_id=eq.${id}`, {
      metode: "PATCH",
      isi: { status: "nonaktif" },
    });
  return selesai(TINDAKAN_PESANAN[tindakan]);
}

export async function ubahHarga(_, isi) {
  const id = teks(isi, "id");
  const harga = angka(isi, "harga", 0, 100000000);
  if (!UUID.test(id)) return GAGAL;
  if (harga === null)
    return { galat: "Harga ditulis angka saja, misalnya 99000." };
  const hasil = await dbAdmin(`pesanan?id=eq.${id}&lunas_pada=is.null`, {
    metode: "PATCH",
    isi: { harga },
  });
  if (!berhasil(hasil))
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

const daftarFoto = (isi) => {
  const f = isi?.foto ?? {};
  return [f.utama, f.wanita, f.pria, ...(f.galeri ?? [])]
    .map((x) => x?.url)
    .filter(Boolean);
};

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
  const foto = daftarFoto(data?.[0]?.isi);
  if (foto.length) await hapusBerkas("undangan", foto, await tokenAdmin());
  revalidatePath("/admin", "layout");
  redirect("/admin/pesanan");
}

/* Undangan */

const JAM = /^([01]\d|2[0-3])[.:][0-5]\d$/;
const pendek = (nilai, maks) =>
  typeof nilai === "string" ? nilai.trim().slice(0, maks) : "";
const jam = (nilai) => (JAM.test(nilai) ? nilai.replace(":", ".") : "");
const larik = (nilai, maks) =>
  (Array.isArray(nilai) ? nilai : []).slice(0, maks);
const satuFoto = (f) =>
  FOTO.test(f?.url)
    ? {
        url: f.url,
        y: Math.min(100, Math.max(0, Math.round(Number(f.y) || 0))),
      }
    : null;

function rapikanIsi(m, batasFoto) {
  const orang = (o) => ({
    lengkap: pendek(o?.lengkap, 80),
    keluarga: pendek(o?.keluarga, 160),
  });
  return {
    wanita: orang(m.wanita),
    pria: orang(m.pria),
    zona: ["WIB", "WITA", "WIT"].includes(m.zona) ? m.zona : "WIB",
    acara: larik(m.acara, 4)
      .map((a) => ({
        nama: pendek(a?.nama, 40),
        mulai: jam(a?.mulai),
        selesai: jam(a?.selesai),
      }))
      .filter((a) => a.nama && a.mulai),
    tempat: {
      nama: pendek(m.tempat?.nama, 100),
      alamat: pendek(m.tempat?.alamat, 200),
    },
    cerita: larik(m.cerita, 8)
      .map((c) => ({
        waktu: pendek(c?.waktu, 20),
        judul: pendek(c?.judul, 80),
        isi: pendek(c?.isi, 500),
      }))
      .filter((c) => c.judul || c.isi),
    amplop: {
      bank: pendek(m.amplop?.bank, 40),
      nomor: pendek(m.amplop?.nomor, 40),
      nama: pendek(m.amplop?.nama, 80),
    },
    foto: {
      utama: satuFoto(m.foto?.utama),
      wanita: satuFoto(m.foto?.wanita),
      pria: satuFoto(m.foto?.pria),
      galeri: larik(m.foto?.galeri, batasFoto).map(satuFoto).filter(Boolean),
    },
  };
}

export async function simpanUndangan(_, isi) {
  await wajibAdmin();
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  let mentah;
  try {
    mentah = JSON.parse(String(isi.get("isi")));
  } catch {
    return GAGAL;
  }
  const lama = await dbAdmin(
    `undangan?select=isi,pesanan(batas_foto)&id=eq.${id}`,
  );
  if (!lama.data?.length) return GAGAL;
  const lagu = teks(isi, "lagu_id");
  const baris = {
    slug: teks(isi, "slug", 60).toLowerCase(),
    tema_id: teks(isi, "tema_id"),
    lagu_id: UUID.test(lagu) ? lagu : null,
    wanita: teks(isi, "wanita", 20),
    pria: teks(isi, "pria", 20),
    tanggal_acara: teks(isi, "tanggal"),
    isi: rapikanIsi(mentah ?? {}, lama.data[0].pesanan.batas_foto),
  };
  if (!baris.wanita || !baris.pria)
    return { galat: "Nama panggilan kedua mempelai wajib diisi." };
  if (!TANGGAL.test(baris.tanggal_acara))
    return { galat: "Tanggal acara belum diisi." };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(baris.slug) || baris.slug.length < 3)
    return {
      galat:
        "Alamat undangan hanya boleh huruf kecil, angka, dan tanda hubung.",
    };
  const hasil = await ubah("undangan", id, baris);
  if (hasil.kode === "23505")
    return { galat: "Alamat undangan itu sudah dipakai. Pilih yang lain." };
  if (!berhasil(hasil)) return GAGAL;
  // Foto yang diganti dibuang supaya penyimpanan tidak penuh
  const dipakai = daftarFoto(baris.isi);
  const buangan = daftarFoto(lama.data[0].isi).filter(
    (f) => !dipakai.includes(f),
  );
  if (buangan.length)
    await hapusBerkas("undangan", buangan, await tokenAdmin());
  return selesai("Undangan tersimpan.");
}

const HASIL_TAYANG = {
  aktif: { pesan: "Undangan sudah tayang." },
  menunggu: { pesan: "Undangan masuk daftar yang menunggu persetujuan." },
  menunggu_bayar: {
    pesan: "Undangan siap. Penayangannya menunggu pembayaran.",
  },
  belum_lunas: {
    galat: "Pesanan ini belum lunas. Catat pembayarannya dulu.",
  },
  tanpa_foto: { galat: "Unggah foto utama dan simpan dulu sebelum tayang." },
  batal: { galat: "Pesanan ini sudah dibatalkan." },
};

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
    if (!acara?.length || !tempat?.nama)
      return { galat: "Isi jam acara dan nama tempat, lalu simpan dulu." };
    const hasil = await dbAdmin("rpc/ajukan_tayang", {
      metode: "POST",
      isi: { p_undangan: id, p_setujui: tindakan === "setujui" },
    });
    const kabar = HASIL_TAYANG[hasil.data] ?? GAGAL;
    return kabar.pesan ? selesai(kabar.pesan, true) : kabar;
  }
  if (tindakan === "nonaktifkan") {
    if (!berhasil(await ubah("undangan", id, { status: "nonaktif" })))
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
  const { id } = await wajibAdmin();
  const nama = teks(isi, "nama", 60);
  const foto = teks(isi, "foto", 90);
  if (!nama) return { galat: "Nama belum diisi." };
  if (foto && !(foto.startsWith(`${id}/`) && FOTO.test(foto.split("/")[1])))
    return GAGAL;
  const lama = await dbAdmin(`profiles?select=foto&id=eq.${id}`);
  // Hanya kolom ini yang boleh dibaca balik, jadi disebut satu per satu
  const hasil = await dbAdmin(`profiles?id=eq.${id}&select=id,foto`, {
    metode: "PATCH",
    isi: { display_name: nama, foto: foto || null },
  });
  if (!berhasil(hasil)) return GAGAL;
  const fotoLama = lama.data?.[0]?.foto;
  if (fotoLama && fotoLama !== foto)
    await hapusBerkas("profil", [fotoLama], await tokenAdmin());
  return selesai("Profil tersimpan.");
}

// Kata sandi lama diminta lagi, supaya orang yang menemukan laptop terbuka
// tidak bisa mengambil alih akunnya. Perangkat lain otomatis keluar.
export async function ubahSandi(_, isi) {
  const { email } = await wajibAdmin();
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
  simpanSesi(await cookies(), masuk.data);
  return { pesan: "Kata sandi diganti. Perangkat lain sudah dikeluarkan." };
}
