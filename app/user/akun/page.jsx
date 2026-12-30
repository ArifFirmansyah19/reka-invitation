import {
  Aperture,
  CircleHelp,
  ExternalLink,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  MessageCircle,
  Smartphone,
} from "lucide-react";
import Link from "next/link";
import Profil from "@/components/admin/Profil";
import TombolKeluar from "@/components/admin/TombolKeluar";
import { FOKUS } from "@/components/landing/gaya";
import { waSiap } from "@/lib/akun";
import { ambilProfil } from "@/lib/pengguna";

export const metadata = { title: "Akun saya, Reka" };

const BARIS = `flex min-h-14 items-center gap-3.5 px-5 font-semibold active:bg-kabut ${FOKUS}`;

export default async function Halaman() {
  const [profil, kodeWa] = await Promise.all([ambilProfil(), waSiap()]);
  const { peran } = profil;
  return (
    <>
      <Profil pengguna={profil} berkas={profil.berkas} waSiap={kodeWa} />
      <div className="mt-10 overflow-hidden rounded-2xl bg-white lg:hidden">
        {peran !== "pengguna" && (
          <Link href="/admin" className={BARIS}>
            <LayoutDashboard aria-hidden="true" size={20} />
            Buka halaman admin
          </Link>
        )}
        {peran === "pengguna" && (
          <Link href="/user/chat" className={BARIS}>
            <MessageCircle aria-hidden="true" size={20} />
            Chat admin
          </Link>
        )}
        <Link href="/user/blast" className={BARIS}>
          <Megaphone aria-hidden="true" size={20} />
          WA Blast
        </Link>
        <Link href="/user/booth" className={BARIS}>
          <Aperture aria-hidden="true" size={20} />
          RekaBooth
        </Link>
        <Link href="/user/cara-pesan" className={BARIS}>
          <ListChecks aria-hidden="true" size={20} />
          Cara pesan
        </Link>
        <Link href="/user/bantuan" className={BARIS}>
          <CircleHelp aria-hidden="true" size={20} />
          Bantuan
        </Link>
        <Link href="/" className={BARIS}>
          <ExternalLink aria-hidden="true" size={20} />
          Buka website
        </Link>
        <Link href="/aplikasi" className={BARIS}>
          <Smartphone aria-hidden="true" size={20} />
          Pasang di HP
        </Link>
        <TombolKeluar className={`w-full text-ceri ${BARIS}`} />
      </div>
    </>
  );
}
