"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  GAGAL,
  HASIL_TAYANG,
  SLUG_DIPAKAI,
  TANGGAL,
  UUID,
  WA_SALAH,
  angka,
  bacaUndangan,
  fotoBuangan,
  nomorWa,
  teks,
} from "@/lib/isian";
import { ambilSatuSaya, dbSaya, rpcSaya, tokenSaya } from "@/lib/pengguna";
import { hapusBerkas } from "@/lib/supabase";
import { TAMBAHAN } from "@/lib/tambahan";

// Aksi pemilik undangan. Harga, status, dan kepemilikan ditentukan database,
// bukan dari isian di sini.

function selesai(pesan) {
  revalidatePath("/user", "layout");
  return { pesan };
}

export async function pesanUndangan(_, isi) {
  const wa = nomorWa(teks(isi, "whatsapp", 30));
  if (wa === null) return WA_SALAH;
  const p = {
    wanita: teks(isi, "wanita", 20),
    pria: teks(isi, "pria", 20),
    tanggal: teks(isi, "tanggal"),
    tema_id: teks(isi, "tema_id"),
    paket_id: teks(isi, "paket_id"),
    cara: teks(isi, "cara"),
    permintaan: teks(isi, "permintaan", 1500),
    whatsapp: wa,
  };
  if (!p.wanita || !p.pria)
    return { galat: "Nama panggilan kedua mempelai wajib diisi." };
  if (!TANGGAL.test(p.tanggal)) return { galat: "Tanggal acara belum diisi." };
  if (p.cara === "admin" && !wa)
    return { galat: "Isi nomor WhatsApp, supaya admin bisa menghubungimu." };
  const { data, pesan } = await rpcSaya("pesan_undangan", { p });
  if (pesan === "terlalu_banyak")
    return {
      galat: "Ada 10 undangan yang belum dibayar. Hapus yang tidak jadi dulu.",
    };
  if (!data) return { galat: "Undangan belum dibuat. Coba lagi." };
  revalidatePath("/user", "layout");
  redirect(`/user/undangan/${data}`);
}

const GALAT_SIMPAN = {
  dipakai: SLUG_DIPAKAI,
  tema: { galat: "Tema itu sudah tidak tersedia. Pilih yang lain." },
  foto: { galat: "Jumlah foto melewati batas paketmu." },
  batal: { galat: "Pesanan undangan ini sudah dibatalkan." },
};

export async function simpanUndanganSaya(_, isi) {
  const id = teks(isi, "id");
  const lama = await ambilSatuSaya(id);
  if (!lama) return GAGAL;
  const { baris, galat } = bacaUndangan(isi, lama.pesanan.batas_foto);
  if (galat) return { galat };
  const { data } = await rpcSaya("simpan_undangan_saya", {
    p_id: id,
    p: baris,
  });
  if (data !== "ok") return GALAT_SIMPAN[data] ?? GAGAL;
  const buangan = fotoBuangan(lama.isi, baris.isi);
  if (buangan.length) await hapusBerkas("undangan", buangan, await tokenSaya());
  return selesai("Undangan tersimpan.");
}

export async function ajukanSaya(_, isi) {
  const u = await ambilSatuSaya(teks(isi, "id"));
  if (!u) return GAGAL;
  if (!u.isi.acara?.length || !u.isi.tempat?.nama)
    return { galat: "Isi jam acara dan nama tempat, lalu simpan dulu." };
  const { data } = await rpcSaya("ajukan_tayang", { p_undangan: u.id });
  const kabar = HASIL_TAYANG[data] ?? GAGAL;
  return kabar.pesan ? selesai(kabar.pesan) : kabar;
}

export async function hapusUndanganSaya(_, isi) {
  const u = await ambilSatuSaya(teks(isi, "id"));
  if (!u) return GAGAL;
  const { data } = await rpcSaya("hapus_undangan_saya", { p_id: u.id });
  if (data !== "ok")
    return {
      galat:
        "Undangan yang sudah dibayar atau buktinya sedang dicek tidak bisa dihapus.",
    };
  const foto = fotoBuangan(u.isi, null);
  if (foto.length) await hapusBerkas("undangan", foto, await tokenSaya());
  revalidatePath("/user", "layout");
  redirect("/user");
}

export async function hapusUcapanSaya(_, isi) {
  const id = angka(isi, "id", 1, Number.MAX_SAFE_INTEGER);
  if (!id) return GAGAL;
  const { data } = await dbSaya(`ucapan?id=eq.${id}`, { metode: "DELETE" });
  return data?.length ? selesai("Ucapan dihapus.") : GAGAL;
}

const HASIL_BUKTI = {
  ok: { pesan: "Bukti terkirim. Admin akan mengeceknya." },
  sudah_ada: { galat: "Bukti sebelumnya masih dicek admin." },
  lunas: { galat: "Ini sudah lunas." },
  batal: { galat: "Pesanan ini sudah dibatalkan." },
  drive: { galat: "Sambungkan Google Drive dulu sebelum membayar." },
};

export async function kirimBukti(_, isi) {
  const id = teks(isi, "id");
  const bukti = teks(isi, "bukti");
  const tujuan = teks(isi, "tujuan", 60);
  if (!UUID.test(id) || !tujuan) return GAGAL;
  if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/.test(bukti))
    return { galat: "Pilih foto atau tangkapan layar bukti bayarnya dulu." };
  const untuk = teks(isi, "untuk");
  const fungsiBukti = Object.hasOwn(TAMBAHAN, untuk)
    ? `kirim_bukti_${untuk}`
    : "kirim_bukti";
  const { data } = await rpcSaya(fungsiBukti, {
    p_undangan: id,
    p_tujuan: tujuan,
    p_bukti: bukti,
    p_catatan: teks(isi, "catatan", 300),
  });
  const hasil = HASIL_BUKTI[data] ?? GAGAL;
  if (!hasil.pesan) return hasil;
  revalidatePath("/admin", "layout");
  return selesai(hasil.pesan);
}
