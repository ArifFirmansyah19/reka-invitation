import { cookies } from "next/headers";
import { COOKIE_AKSES, hapusSesi, panggil } from "@/lib/supabase";

export async function POST() {
  const cookie = await cookies();
  const token = cookie.get(COOKIE_AKSES)?.value;
  if (token) await panggil("/logout?scope=local", { token });
  hapusSesi(cookie);
  return Response.json({ ok: true });
}
