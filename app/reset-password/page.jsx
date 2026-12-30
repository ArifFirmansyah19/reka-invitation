import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FormSandiBaru } from "@/components/akun/Formulir";
import { ambilPengguna } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { COOKIE_PULIH } from "@/lib/supabase";

export const metadata = {
  title: "Kata sandi baru, Reka Invitation",
  // Alamatnya membawa kunci dari email, jadi tidak ikut terkirim ke situs lain
  referrer: "same-origin",
  robots: { index: false },
};

export default async function HalamanSandiBaru({ searchParams }) {
  const { kunci } = await searchParams;
  const dariEmail = typeof kunci === "string" && /^[\w-]{20,200}$/.test(kunci);
  // Yang sekadar sedang masuk mengganti kata sandi dari halaman Akun, karena di
  // sana kata sandi lamanya ditanya dulu
  if (
    !dariEmail &&
    (!(await cookies()).has(COOKIE_PULIH) || !(await ambilPengguna()))
  )
    redirect("/forgot-password?pesan=link-habis");
  return (
    <div className={fontTema}>
      <FormSandiBaru kunci={dariEmail ? kunci : undefined} />
    </div>
  );
}
