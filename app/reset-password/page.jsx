import { redirect } from "next/navigation";
import { FormSandiBaru } from "@/components/akun/Formulir";
import { ambilPengguna } from "@/lib/akun";
import { fontTema } from "@/lib/font";

export const metadata = { title: "Kata sandi baru, Reka Invitation" };

export default async function HalamanSandiBaru() {
  if (!(await ambilPengguna())) redirect("/forgot-password?pesan=link-habis");
  return (
    <div className={fontTema}>
      <FormSandiBaru />
    </div>
  );
}
