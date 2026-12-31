import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { wajibMasuk } from "@/lib/akun";
import { COOKIE_DRIVE, alamatIzin, halamanTambahan } from "@/lib/izinDrive";
import { ambilBooth, dbSaya } from "@/lib/pengguna";
import { SITUS } from "@/lib/supabase";
import { sesudahPasang } from "@/lib/tambahan";

// Mengantar pemilik undangan ke halaman izin Google
export async function GET(request) {
  const isi = new URL(request.url).searchParams;
  const id = isi.get("undangan") ?? "";
  const untuk = ["suara", "galeri"].includes(isi.get("untuk"))
    ? isi.get("untuk")
    : "booth";
  const { peran, email, google } = await wajibMasuk(
    `/user/undangan/${id}/${untuk}`,
  );
  const dari =
    peran !== "pengguna" && isi.get("dari") === "admin" ? "admin" : "user";
  const [d, atur] = await Promise.all([
    ambilBooth(id),
    dbSaya("pengaturan?select=google_client_id"),
  ]);
  if (!d) redirect(`/${dari}`);
  const halaman = halamanTambahan(dari, d.id, untuk);
  const clientId = atur.data?.[0]?.google_client_id;
  if (!clientId) redirect(`${halaman}?drive=belum_siap`);
  const asal = isi.get("asal") === "checkout" ? "checkout" : undefined;
  // Tambahannya sudah masuk ke undangan, jadi tidak perlu kembali ke sini
  const lanjut =
    dari === "user" &&
    isi.get("lanjut") === "ya" &&
    sesudahPasang({ d, untuk, asal, tersambung: true });
  const { alamat, bekal } = await alamatIzin(
    clientId,
    google && isi.get("akun") === "saya" ? email : "",
  );
  (await cookies()).set(
    COOKIE_DRIVE,
    JSON.stringify({ ...bekal, id: d.id, dari, untuk, asal, lanjut }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: SITUS.startsWith("https://"),
      path: "/drive",
      maxAge: 600,
    },
  );
  redirect(alamat);
}
