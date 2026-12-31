import { cookies } from "next/headers";
import { COOKIE_AKSES, COOKIE_SEGAR, hapusSesi, panggil } from "@/lib/supabase";

export async function POST() {
  const cookie = await cookies();
  let token = cookie.get(COOKIE_AKSES)?.value;
  const segar = cookie.get(COOKIE_SEGAR)?.value;
  // Token aksesnya bisa sudah habis duluan. Diperbarui sekali supaya sesinya
  // benar-benar dicabut, bukan hanya dilupakan di perangkat ini.
  if (!token && segar) {
    const { data } = await panggil("/token?grant_type=refresh_token", {
      isi: { refresh_token: segar },
    });
    token = data?.access_token;
  }
  if (token) await panggil("/logout?scope=local", { token });
  hapusSesi(cookie);
  return Response.json({ ok: true });
}
