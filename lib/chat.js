import "server-only";

import { cookies } from "next/headers";
import { UUID } from "./isian";
import { COOKIE_AKSES, SINYAL, alamatBerkas, db } from "./supabase";

// Chat pelanggan dan admin. Siapa boleh membaca apa diperiksa database, jadi di
// sini cukup meneruskan token yang sedang masuk.
async function panggilChat(nama, isi) {
  const token = (await cookies()).get(COOKIE_AKSES)?.value;
  if (!token) return { kode: "masuk" };
  return db(`rpc/${nama}`, { metode: "POST", isi, token });
}

const denganFoto = (o) =>
  o && { ...o, foto: o.foto && alamatBerkas("profil", o.foto) };

// Dipakai di semua halaman, jadi kegagalannya tidak boleh menutup halaman
export async function ambilRingkasChat(admin = false) {
  const { data } = await panggilChat("chat_ringkas", { p_admin: admin });
  return data?.topik ? { ...SINYAL, topik: data.topik, baru: data.baru } : null;
}

// untuk: id pelanggan, hanya diisi admin
export async function bukaChat({ untuk = null, setelah = 0, tandai = true }) {
  if (untuk !== null && !UUID.test(untuk)) return null;
  const { data } = await panggilChat("chat_buka", {
    p_pengguna: untuk,
    p_setelah: setelah,
    p_tandai: tandai,
  });
  return data ? { ...data, orang: denganFoto(data.orang) } : null;
}

export async function kirimChat({ isi, untuk = null }) {
  if (untuk !== null && !UUID.test(untuk)) return null;
  const { data } = await panggilChat("chat_kirim", {
    p_isi: isi,
    p_pengguna: untuk,
  });
  return data ?? null;
}

export async function ambilDaftarChat() {
  const { data } = await panggilChat("chat_daftar", {});
  if (!data) throw new Error("Chat belum bisa dibuka");
  return data.map(denganFoto);
}
