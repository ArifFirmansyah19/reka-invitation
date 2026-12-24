import Kerangka from "@/components/admin/Kerangka";
import { redirect } from "next/navigation";
import { ambilProfil } from "@/lib/pengguna";

export const viewport = { themeColor: "#F1EFF0", viewportFit: "cover" };

export default async function LayoutUser({ children }) {
  const { nama, email, peran, foto, whatsapp } = await ambilProfil();
  if (peran === "pengguna" && !whatsapp) redirect("/lengkapi");
  return (
    <Kerangka bagian="pengguna" pengguna={{ nama, email, peran, foto }}>
      {children}
    </Kerangka>
  );
}
