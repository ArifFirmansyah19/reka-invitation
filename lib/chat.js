import "server-only";

import { cookies } from "next/headers";
import { UUID } from "./isian";
import { batasBerkas } from "./berkasChat";
import {
  COOKIE_AKSES,
  SINYAL,
  alamatBerkas,
  db,
  hapusBerkas,
  izinUnggah,
  tautanRahasia,
} from "./supabase";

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
export async function bukaChat({
  untuk = null,
  setelah = 0,
  tandai = true,
  sebelum = null,
}) {
  if (untuk !== null && !UUID.test(untuk)) return null;
  const { data } = await panggilChat("chat_buka", {
    p_pengguna: untuk,
    p_setelah: setelah,
    p_tandai: tandai,
    p_sebelum: sebelum,
  });
  return data
    ? {
        ...data,
        orang: denganFoto(data.orang),
        admin: data.admin?.map(denganFoto),
      }
    : null;
}

export async function kirimChat({ isi, untuk = null, berkas = null }) {
  if (untuk !== null && !UUID.test(untuk)) return null;
  const { data } = await panggilChat("chat_kirim", {
    p_isi: isi,
    p_pengguna: untuk,
    p_berkas: berkas,
  });
  return data ?? null;
}

// Izin mengunggah satu foto atau dokumen ke folder obrolannya
export async function izinBerkasChat({ untuk = null, tipe, ukuran }) {
  const token = (await cookies()).get(COOKIE_AKSES)?.value;
  const akhiran = batasBerkas(tipe, ukuran);
  if (!token || !akhiran || (untuk !== null && !UUID.test(untuk))) return null;
  const pemilik = untuk ?? idPemilik(token);
  if (!UUID.test(pemilik)) return null;
  const jalur = `${pemilik}/${crypto.randomUUID()}.${akhiran}`;
  const url = await izinUnggah("chat", jalur, token);
  return url && { url, jalur };
}

// Hanya untuk menentukan nama folder. Boleh tidaknya diperiksa database.
const idPemilik = (token) => {
  try {
    return JSON.parse(Buffer.from(token.split(".")[1], "base64url")).sub;
  } catch {
    return "";
  }
};

// Alamat sementara satu berkas. Bukan miliknya berarti tidak ada hasil.
export async function tautanBerkasChat(jalur) {
  const token = (await cookies()).get(COOKIE_AKSES)?.value;
  return token && (await tautanRahasia("chat", [jalur], token))[jalur];
}

// Tanpa ids berarti seluruh obrolan. semua: hilang juga di lawan bicara.
export async function hapusChat({ ids = null, semua = false, untuk = null }) {
  if (untuk !== null && !UUID.test(untuk)) return null;
  const { data } = await panggilChat("chat_hapus", {
    p_ids: ids,
    p_semua: semua,
    p_pengguna: untuk,
  });
  if (!data || data.galat) return null;
  if (data.berkas.length)
    await hapusBerkas(
      "chat",
      data.berkas,
      (await cookies()).get(COOKIE_AKSES)?.value,
    );
  return { ok: true };
}

// Hanya admin: berkasnya hilang untuk kedua pihak, tulisannya tetap ada
export async function hapusBerkasChat({ ids = null, untuk }) {
  if (!UUID.test(untuk ?? "")) return null;
  const { data } = await panggilChat("chat_hapus_berkas", {
    p_pengguna: untuk,
    p_ids: ids,
  });
  if (!data) return null;
  if (data.berkas.length)
    await hapusBerkas(
      "chat",
      data.berkas,
      (await cookies()).get(COOKIE_AKSES)?.value,
    );
  return { ok: true };
}

export async function ambilDaftarChat() {
  const { data } = await panggilChat("chat_daftar", {});
  if (!data) throw new Error("Chat belum bisa dibuka");
  return data.map(denganFoto);
}
