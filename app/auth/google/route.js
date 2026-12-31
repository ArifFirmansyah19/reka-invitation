import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { amanLanjut, berandaPeran, perluNomor } from "@/lib/akun";
import { ambilTiketGoogle } from "@/lib/google";
import {
  SITUS,
  ambilAkses,
  fungsi,
  mulaiSesi,
  panggil,
  simpanCalon,
} from "@/lib/supabase";

// 303 supaya kiriman dari Google berubah menjadi membuka halaman biasa
const ke = (jalur) => NextResponse.redirect(new URL(jalur, SITUS), 303);

export const GET = () => ke("/login");

// Tempat Google mengirim hasil masuk. Tanda pengenalnya diperiksa Supabase:
// tanda tangan Google, Client ID, masa berlaku, dan nonce.
export async function POST(request) {
  const cookie = await cookies();
  const tiket = ambilTiketGoogle(cookie);
  const isi = await request.formData().catch(() => new FormData());
  // Harus browser yang sama dengan yang menekan tombolnya
  if (!tiket || isi.get("state") !== tiket.tanda)
    return ke("/login?pesan=google-gagal");
  if (isi.get("error") === "access_denied")
    return ke("/login?pesan=google-batal");
  const pengenal = isi.get("id_token");
  if (typeof pengenal !== "string" || !pengenal)
    return ke("/login?pesan=google-gagal");

  // Orang baru: akunnya belum dibuat sampai nomor WhatsApp-nya diisi
  const lanjut = amanLanjut(tiket.lanjut);
  const isiNomor = `/lengkapi?lanjut=${encodeURIComponent(lanjut)}`;
  const calon = { pengenal, nonce: tiket.nonce };
  const { keadaan } = await fungsi("akun-google", {
    tindakan: "cek",
    ...calon,
  });
  if (keadaan === "baru") {
    simpanCalon(cookie, calon);
    return ke(isiNomor);
  }
  if (keadaan !== "ada") return ke("/login?pesan=google-gagal");

  const { data, galat } = await panggil("/token?grant_type=id_token", {
    isi: { provider: "google", id_token: pengenal, nonce: tiket.nonce },
  });
  if (galat || !data?.access_token) return ke("/login?pesan=google-gagal");
  const akses = await ambilAkses(data.access_token);
  if (!akses?.aktif) return ke("/login?pesan=nonaktif");
  mulaiSesi(cookie, data);
  // Akun lama yang belum punya nomor
  if (await perluNomor(akses, data.access_token)) return ke(isiNomor);
  return ke(lanjut || berandaPeran(akses.peran));
}
