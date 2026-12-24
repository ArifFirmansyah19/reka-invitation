"use server";

import { ambilKatalog, gabungBingkai } from "@/lib/katalog";
import { ALAMAT_DRIVE, db } from "@/lib/supabase";

const teks = (nilai, maks) =>
  typeof nilai === "string" ? nilai.trim().slice(0, maks) : "";

// Dipanggil sekali saat undangan dibuka di browser tamu
export async function catatKunjungan(slug, baru) {
  await db("rpc/catat_kunjungan", {
    metode: "POST",
    isi: { p_slug: teks(slug, 60), p_baru: baru === true },
  });
}

// Mengembalikan pesan kalau gagal, kosong kalau berhasil
export async function kirimUcapan({ slug, nama, hadir, pesan }) {
  const { data } = await db("rpc/kirim_ucapan", {
    metode: "POST",
    isi: {
      p_slug: teks(slug, 60),
      p_nama: teks(nama, 40),
      p_hadir: hadir === true,
      p_pesan: teks(pesan, 300),
    },
  });
  if (data === "ok") return "";
  if (data === "penuh")
    return "Sedang banyak yang mengirim. Coba lagi sebentar.";
  return "Belum terkirim. Coba lagi.";
}

// Template dan tulisan photobooth, diambil saat tamu membukanya dari undangan.
// Tanpa slug berarti demo, jadi semua template yang aktif ditampilkan.
export async function bahanBooth(slug) {
  const alamat = teks(slug, 60);
  if (!alamat) return { semua: (await ambilKatalog()).bingkai };
  const { data, kode } = await db("rpc/buka_booth", {
    metode: "POST",
    isi: { p_slug: alamat },
  });
  if (kode) throw new Error("Photobooth belum bisa dibuka");
  return {
    semua: (data?.semua ?? []).map(gabungBingkai).filter(Boolean),
    tulisan: data?.tulisan,
    alamat: ALAMAT_DRIVE,
  };
}
