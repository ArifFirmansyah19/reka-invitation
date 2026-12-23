"use server";

import { revalidatePath } from "next/cache";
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
    p_bingkai: teks(isi, "bingkai", 40),
  });
  if (data === "bingkai")
    return { galat: "Template itu sudah tidak tersedia. Pilih yang lain." };
  if (data === "batal") return { galat: "Pesanan undangan ini dibatalkan." };
  return data === "ok" ? selesai("Template dipasang.") : GAGAL;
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

export async function pesanSuara(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await rpcSaya("pesan_suara", { p_undangan: id });
  if (data === "batal") return { galat: "Pesanan undangan ini dibatalkan." };
  return data === "ok" ? selesai("Pesan suara dipasang.") : GAGAL;
}

const KABAR = {
  lunas: "Pembayaran dicatat.",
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
