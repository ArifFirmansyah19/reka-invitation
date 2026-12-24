import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FormSandiBaru } from "@/components/akun/Formulir";
import { ambilPengguna } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { COOKIE_PULIH } from "@/lib/supabase";

export const metadata = { title: "Kata sandi baru, Reka Invitation" };

export default async function HalamanSandiBaru() {
  // Yang sekadar sedang masuk mengganti kata sandi dari halaman Akun, karena di
  // sana kata sandi lamanya ditanya dulu
  if (!(await cookies()).has(COOKIE_PULIH) || !(await ambilPengguna()))
    redirect("/forgot-password?pesan=link-habis");
  return (
    <div className={fontTema}>
      <FormSandiBaru />
    </div>
  );
}
