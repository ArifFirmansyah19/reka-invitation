"use server";

import { revalidatePath } from "next/cache";
import { GAGAL, UUID } from "@/lib/isian";
import { dbSaya, rpcSaya } from "@/lib/pengguna";

// Dipakai pemilik undangan dan admin. Aturan database memastikan orang lain
// tidak bisa melihat atau mengubah daftar tamunya.

const NOMOR = /^[1-9]\d{8,14}$/;
const bersih = (t) => ({
  nama: String(t?.nama ?? "")
    .trim()
    .slice(0, 60),
  nomor: String(t?.nomor ?? ""),
});
const segarkan = () => {
  revalidatePath("/user", "layout");
  revalidatePath("/admin", "layout");
};
const daftarId = (id) =>
  (Array.isArray(id) ? id : [])
    .filter((n) => Number.isSafeInteger(n) && n > 0)
    .slice(0, 3000);

export async function tambahTamu(undangan, daftar) {
  if (!UUID.test(undangan) || !Array.isArray(daftar)) return GAGAL;
  const tamu = daftar
    .slice(0, 3000)
    .map(bersih)
    .filter((t) => t.nama && NOMOR.test(t.nomor));
  if (!tamu.length) return { galat: "Belum ada tamu yang bisa disimpan." };
  const hasil = await dbSaya("tamu?select=id,nama,nomor,dikirim_pada", {
    metode: "POST",
    isi: tamu.map((t) => ({ ...t, undangan_id: undangan })),
  });
  if (hasil.pesan === "batas_tamu")
    return {
      galat:
        "Jumlah tamu melewati batas paket undanganmu. Kurangi daftarnya, atau pindah ke tema yang paketnya lebih tinggi.",
    };
  if (!hasil.data?.length) return GAGAL;
  segarkan();
  return { pesan: `${tamu.length} tamu ditambahkan.` };
}

export async function tandaiTamu(id, terkirim) {
  const daftar = daftarId([id]);
  if (!daftar.length) return GAGAL;
  const hasil = await dbSaya(`tamu?id=eq.${daftar[0]}&select=id`, {
    metode: "PATCH",
    isi: { dikirim_pada: terkirim ? new Date().toISOString() : null },
  });
  return hasil.data?.length ? { pesan: "Tersimpan." } : GAGAL;
}

export async function ubahTamu(id, isi) {
  const daftar = daftarId([id]);
  const baru = bersih(isi);
  if (!daftar.length || !baru.nama || !NOMOR.test(baru.nomor)) return GAGAL;
  const hasil = await dbSaya(`tamu?id=eq.${daftar[0]}&select=id`, {
    metode: "PATCH",
    isi: baru,
  });
  if (!hasil.data?.length) return GAGAL;
  segarkan();
  return { pesan: "Data tamu diubah." };
}

export async function hapusTamu(undangan, id) {
  if (!UUID.test(undangan)) return GAGAL;
  const saring = id === "semua" ? "" : `&id=eq.${daftarId([id])[0] ?? 0}`;
  const hasil = await dbSaya(
    `tamu?undangan_id=eq.${undangan}${saring}&select=id`,
    {
      metode: "DELETE",
    },
  );
  if (!hasil.data?.length) return GAGAL;
  segarkan();
  return { pesan: "Tamu dihapus." };
}

export async function simpanPesan(_, isi) {
  const id = String(isi.get("id"));
  const pesan = String(isi.get("pesan") ?? "")
    .trim()
    .slice(0, 1500);
  if (!UUID.test(id)) return GAGAL;
  if (!pesan.includes("{link}"))
    return {
      galat: "Tulisan {link} harus ada, supaya tamu bisa membuka undangannya.",
    };
  const { data } = await rpcSaya("simpan_pesan_wa", {
    p_id: id,
    p_pesan: pesan,
  });
  if (data !== "ok") return GAGAL;
  segarkan();
  return { pesan: "Pesan tersimpan." };
}
