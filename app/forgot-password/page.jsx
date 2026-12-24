import { FormLupa } from "@/components/akun/Formulir";
import { waSiap } from "@/lib/akun";
import { fontTema } from "@/lib/font";

export const metadata = { title: "Lupa kata sandi, Reka Invitation" };

export default async function HalamanLupa({ searchParams }) {
  const { pesan } = await searchParams;
  return (
    <div className={fontTema}>
      <FormLupa pesan={pesan} waSiap={await waSiap()} />
    </div>
  );
}
