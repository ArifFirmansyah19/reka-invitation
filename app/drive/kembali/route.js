import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ALAMAT_KEMBALI, COOKIE_DRIVE, halamanTambahan } from "@/lib/izinDrive";
import { UUID } from "@/lib/isian";
import { tokenSaya } from "@/lib/pengguna";
import { KODE_PRATINJAU } from "@/lib/pratinjau";
import { fungsi } from "@/lib/supabase";

// Google kembali ke sini. Tanda di cookie memastikan yang kembali adalah orang
// yang tadi memulai, jadi Drive orang lain tidak bisa diselipkan.
export async function GET(request) {
  const isi = new URL(request.url).searchParams;
  const cookie = await cookies();
  let bekal = {};
  try {
    bekal = JSON.parse(cookie.get(COOKIE_DRIVE)?.value ?? "{}");
  } catch {
    // Cookie rusak dianggap tidak ada
  }
  cookie.delete({ name: COOKIE_DRIVE, path: "/drive" });
  if (KODE_PRATINJAU.test(bekal.kode ?? "")) {
    const kembali = `/lihat/${bekal.kode}?drive=`;
    if (!bekal.tanda || isi.get("state") !== bekal.tanda)
      redirect(`${kembali}gagal`);
    if (!isi.get("code")) redirect(`${kembali}izin`);
    const hasil = await fungsi("drive-pratinjau", {
      pratinjau: bekal.kode,
      code: isi.get("code"),
      verifier: bekal.rahasia,
      kembali: ALAMAT_KEMBALI,
    });
    redirect(kembali + encodeURIComponent(hasil?.kode ?? "gagal"));
  }
  if (!UUID.test(bekal.id ?? "")) redirect("/user");
  const halaman = halamanTambahan(bekal.dari, bekal.id, bekal.untuk);
  if (!bekal.tanda || isi.get("state") !== bekal.tanda)
    redirect(`${halaman}?drive=gagal`);
  if (!isi.get("code")) redirect(`${halaman}?drive=izin`);
  const hasil = await fungsi(
    "drive",
    {
      tindakan: "sambung",
      undangan: bekal.id,
      code: isi.get("code"),
      verifier: bekal.rahasia,
      kembali: ALAMAT_KEMBALI,
    },
    await tokenSaya(),
  );
  revalidatePath("/user", "layout");
  const kode = hasil?.kode ?? "gagal";
  // Hanya ke halaman undangan yang sama
  if (kode === "ok" && bekal.lanjut?.startsWith?.(`/user/undangan/${bekal.id}`))
    redirect(bekal.lanjut);
  redirect(
    `${halaman}?drive=${encodeURIComponent(kode)}${bekal.asal === "checkout" ? "&asal=checkout" : ""}`,
  );
}
