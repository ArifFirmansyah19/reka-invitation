"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { GAGAL, UUID, teks } from "@/lib/isian";
import { rpcSaya, tokenSaya } from "@/lib/pengguna";
import { fungsi } from "@/lib/supabase";
import { TAMBAHAN } from "@/lib/tambahan";

// Harga, kepemilikan, dan peran ditentukan database, bukan dari isian di sini

function selesai(pesan) {
  revalidatePath("/user", "layout");
  revalidatePath("/admin", "layout");
  return { pesan };
}

export async function pilihTemplate(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await rpcSaya("pesan_booth", {
    p_undangan: id,
    p_pilihan: teks(isi, "pilihan", 450).split(",").filter(Boolean),
  });
  if (data === "banyak") return { galat: "Paling banyak 10 template." };
  if (data === "jatah")
    return { galat: "Jumlahnya melebihi template yang sudah dibayar." };
  if (data === "menunggu")
    return {
      galat:
        "Pembayaranmu sedang dicek, jadi jumlah template belum bisa diubah.",
    };
  if (data === "bingkai")
    return {
      galat: "Ada template yang sudah tidak tersedia. Pilih yang lain.",
    };
  if (data === "batal") return { galat: "Pesanan undangan ini dibatalkan." };
  return data === "ok" ? selesai("Template tersimpan.") : GAGAL;
}

// Draf data dan pilihan template, sebelum RekaBooth ditambahkan
export async function simpanDrafBooth(id, tulisan, pilihan) {
  if (!UUID.test(id) || !Array.isArray(pilihan)) return GAGAL;
  const { data } = await rpcSaya("simpan_draf_booth", {
    p_undangan: id,
    p_tulisan: tulisan ?? {},
    p_pilihan: pilihan.map(String),
  });
  if (data === "isi")
    return { galat: "Ada tulisan yang terlalu panjang. Pendekkan dulu." };
  if (data !== "ok") return GAGAL;
  revalidatePath(`/user/undangan/${id}/booth`);
  return { pesan: "Draf tersimpan." };
}

const GALAT_PASANG = {
  isi: "Ada tulisan yang terlalu panjang. Pendekkan dulu.",
  banyak: "Paling banyak 10 template.",
  menunggu:
    "Pembayaranmu sedang dicek, jadi jumlah template belum bisa diubah.",
  bingkai: "Ada template yang sudah tidak tersedia. Pilih yang lain.",
  batal: "Pesanan undangan ini dibatalkan.",
};

export async function pasangBooth(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  let tulisan;
  try {
    tulisan = JSON.parse(teks(isi, "tulisan", 20000));
  } catch {
    return GAGAL;
  }
  const { data } = await rpcSaya("pasang_booth", {
    p_undangan: id,
    p_pilihan: teks(isi, "pilihan", 450).split(",").filter(Boolean),
    p_tulisan: tulisan,
  });
  if (data !== "ok")
    return GALAT_PASANG[data] ? { galat: GALAT_PASANG[data] } : GAGAL;
  return selesai("RekaBooth ditambahkan.");
}

const GALAT_TAMBAH = {
  banyak: "Semuanya paling banyak 10 template.",
  bingkai: "Ada template yang sudah kamu punya atau tidak tersedia lagi.",
  dicek: "Pembayaran template sebelumnya masih dicek. Tunggu sebentar, ya.",
  sisa: "Masih ada template yang sudah dibayar dan belum dipilih. Pakai itu dulu.",
  batal: "Pesanan undangan ini dibatalkan.",
};

// Menambah template setelah RekaBooth lunas. Harganya dihitung database.
// Pilihan kosong berarti tidak jadi menambah.
export async function tambahTemplate(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const pilihan = teks(isi, "pilihan", 450).split(",").filter(Boolean);
  const { data } = await rpcSaya("tambah_template", {
    p_undangan: id,
    p_pilihan: pilihan,
  });
  if (data !== "ok")
    return GALAT_TAMBAH[data] ? { galat: GALAT_TAMBAH[data] } : GAGAL;
  const hasil = selesai("Tambahannya dibatalkan.");
  if (!pilihan.length) return hasil;
  redirect(`/user/undangan/${id}/template/bayar`);
}

// Isinya diperiksa lagi di database: panjang, jumlah baris, dan kepemilikan
export async function simpanTulisan(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  let tulisan;
  try {
    tulisan = JSON.parse(teks(isi, "tulisan", 20000));
  } catch {
    return GAGAL;
  }
  const { data } = await rpcSaya("atur_tulisan_booth", {
    p_undangan: id,
    p_tulisan: tulisan,
  });
  if (data === "isi")
    return { galat: "Ada tulisan yang terlalu panjang. Pendekkan dulu." };
  return data === "ok" ? selesai("Tulisan tersimpan.") : GAGAL;
}

export async function putusDrive(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { kode } = await fungsi(
    "drive",
    { tindakan: "putus", undangan: id },
    await tokenSaya(),
  );
  return kode === "ok" ? selesai("Google Drive diputus.") : GAGAL;
}

// RekaVoice dan GaleryManten: satu harga untuk satu undangan
export async function pesanTambahan(_, isi) {
  const id = teks(isi, "id");
  const untuk = teks(isi, "untuk");
  if (!UUID.test(id) || !["suara", "galeri"].includes(untuk)) return GAGAL;
  const { data } = await rpcSaya(`pesan_${untuk}`, {
    p_undangan: id,
    ...(untuk === "galeri" && { p_ukuran: teks(isi, "ukuran", 4) || null }),
  });
  if (data === "batal") return { galat: "Pesanan undangan ini dibatalkan." };
  return data === "ok"
    ? selesai(`${TAMBAHAN[untuk].nama} ditambahkan.`)
    : GAGAL;
}

export async function bukaGaleri(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const buka = teks(isi, "buka") === "ya";
  const { data } = await rpcSaya("buka_galeri", {
    p_undangan: id,
    p_buka: buka,
  });
  return data === "ok"
    ? selesai(buka ? "Kiriman foto dibuka." : "Kiriman foto ditutup.")
    : GAGAL;
}

const KABAR = {
  lunas: "Pembayaran dicatat.",
  tambah: "Jatah template ditambah.",
  aktifkan: "Sudah dinyalakan.",
  nonaktifkan: "Sudah dimatikan.",
};

// Khusus admin, dan database memeriksanya lagi
export async function aturTambahan(_, isi) {
  const id = teks(isi, "id");
  const untuk = teks(isi, "untuk");
  if (!Object.hasOwn(TAMBAHAN, untuk)) return GAGAL;
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id) || !Object.hasOwn(KABAR, tindakan)) return GAGAL;
  const { data } = await rpcSaya(`atur_${untuk}`, {
    p_undangan: id,
    p_tindakan: tindakan,
  });
  return data === "ok" ? selesai(KABAR[tindakan]) : GAGAL;
}
