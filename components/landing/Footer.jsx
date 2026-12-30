"use client";

import {
  CircleQuestionMark,
  Camera,
  Download,
  LayoutGrid,
  ListChecks,
  LogIn,
  PencilLine,
  ScrollText,
  ShieldCheck,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useKata } from "@/lib/bahasa";
import { IKON } from "@/lib/ikon";
import { tautanWhatsApp } from "@/lib/kontak";
import { Lambang } from "./Logo";
import { FOKUS_TERANG, WADAH } from "./gaya";

const menuBawah = (kata, depan) => [
  { href: "/tema", label: kata("Semua tema", "All themes"), Ikon: LayoutGrid },
  { href: "/coba", label: kata("Coba isi", "Try it"), Ikon: PencilLine },
  {
    href: "/cara-pesan",
    label: kata("Cara pesan", "How to order"),
    Ikon: ListChecks,
  },
  { href: `${depan}#booth`, label: "RekaBooth", Ikon: Camera },
  { href: `${depan}#harga`, label: kata("Harga", "Pricing"), Ikon: Tag },
  {
    href: "/bantuan",
    label: kata("Bantuan", "Help"),
    Ikon: CircleQuestionMark,
  },
  { href: "/login", label: kata("Masuk", "Log in"), Ikon: LogIn },
  {
    href: "/aplikasi",
    label: kata("Pasang aplikasi", "Get the app"),
    Ikon: Download,
  },
  { href: "/ketentuan", label: kata("Ketentuan", "Terms"), Ikon: ScrollText },
  { href: "/privasi", label: kata("Privasi", "Privacy"), Ikon: ShieldCheck },
];

const BARIS = `inline-flex min-h-11 items-center gap-3 font-semibold transition-colors hover:text-ceri-lembut ${FOKUS_TERANG}`;
const BULAT = `grid size-11 cursor-pointer place-items-center rounded-full bg-white/12 transition-colors hover:bg-white hover:text-ceri-gelap ${FOKUS_TERANG}`;

// Ikon yang akunnya belum diisi di Pengaturan tetap terlihat, tapi redup dan
// belum bisa ditekan.
export default function Footer({ kontak = {} }) {
  const kata = useKata();
  const { whatsapp, instagram, tiktok } = kontak;
  const akun = [
    ["whatsapp", "WhatsApp Reka", tautanWhatsApp(whatsapp)],
    [
      "instagram",
      "Instagram Reka",
      instagram && `https://www.instagram.com/${instagram}/`,
    ],
    ["tiktok", "TikTok Reka", tiktok && `https://www.tiktok.com/@${tiktok}`],
  ];

  return (
    <footer className="bg-ceri-gelap text-white">
      <div
        className={`${WADAH} grid gap-x-16 gap-y-10 pt-12 pb-8 lg:pb-10 lg:grid-cols-[minmax(19rem,1fr)_auto] lg:pt-14`}
      >
        <div>
          <p className="flex items-center gap-3 text-2xl font-extrabold tracking-[-0.03em]">
            <Lambang className="size-11 shrink-0" />
            Reka Invitation
          </p>
          <p className="mt-4 max-w-[40ch] text-pretty text-white/85">
            {kata(
              "Reka berarti menyusun dan merancang. Begitu juga undanganmu, disusun sampai pas dengan ceritamu.",
              "Reka is Indonesian for arranging and designing. That is what we do with your invitation, until it fits your story.",
            )}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {akun.map(([ikon, nama, tautan]) => {
              const Wadah = tautan ? "a" : "span";
              return (
                <li key={ikon}>
                  <Wadah
                    {...(tautan
                      ? {
                          href: tautan,
                          target: "_blank",
                          rel: "noopener noreferrer",
                          "aria-label": nama,
                          title: nama,
                          className: BULAT,
                        }
                      : {
                          "aria-hidden": true,
                          className:
                            "grid size-11 place-items-center rounded-full bg-white/12 text-white/60",
                        })}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="size-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={IKON[ikon]} />
                    </svg>
                  </Wadah>
                </li>
              );
            })}
          </ul>
        </div>
        <nav aria-label={kata("Menu bawah", "Footer menu")}>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-3 xl:grid-cols-4 xl:gap-x-10">
            {menuBawah(kata, kata("/", "/en")).map(({ href, label, Ikon }) => (
              <li key={href}>
                <Link href={href} className={BARIS}>
                  <Ikon
                    aria-hidden="true"
                    size={19}
                    className="shrink-0 text-ceri-lembut"
                  />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {/* Di HP dua baris kecil, pas di antara tombol musik dan chat */}
      <div className={`${WADAH} pb-6 lg:pb-8`}>
        <p className="border-t border-white/15 pt-5 text-center text-xs leading-normal text-white/80 sm:text-sm lg:pt-6">
          © {new Date().getFullYear()} Reka Invitation.{" "}
          <span className="max-sm:block">All rights reserved.</span>
        </p>
      </div>
    </footer>
  );
}
