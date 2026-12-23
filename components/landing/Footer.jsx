import {
  CircleQuestionMark,
  Camera,
  Download,
  LayoutGrid,
  ListChecks,
  LogIn,
  PencilLine,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { IKON } from "@/lib/ikon";
import { tautanWhatsApp } from "@/lib/kontak";
import { Lambang } from "./Logo";
import { FOKUS_TERANG, WADAH } from "./gaya";
import Ringkas from "./Ringkas";

const MENU = [
  { href: "/tema", label: "Semua tema", Ikon: LayoutGrid },
  { href: "/coba", label: "Coba isi", Ikon: PencilLine },
  { href: "/#cara", label: "Cara pesan", Ikon: ListChecks },
  { href: "/#booth", label: "RekaBooth", Ikon: Camera },
  { href: "/#harga", label: "Harga", Ikon: Tag },
  { href: "/bantuan", label: "Bantuan", Ikon: CircleQuestionMark },
  { href: "/login", label: "Masuk", Ikon: LogIn },
  { href: "/aplikasi", label: "Pasang aplikasi", Ikon: Download },
];

const BARIS = `inline-flex min-h-11 items-center gap-3 font-semibold transition-colors hover:text-ceri-lembut ${FOKUS_TERANG}`;
const BULAT = `grid size-11 cursor-pointer place-items-center rounded-full bg-white/12 transition-colors hover:bg-white hover:text-ceri-gelap ${FOKUS_TERANG}`;

// Ikon yang akunnya belum diisi di Pengaturan tetap terlihat, tapi redup dan
// belum bisa ditekan.
export default function Footer({ kontak = {} }) {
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
        className={`${WADAH} grid gap-x-16 gap-y-10 pt-12 pb-8 lg:pb-10 lg:grid-cols-[1fr_auto] lg:pt-14`}
      >
        <div>
          <p className="flex items-center gap-3 text-2xl font-extrabold tracking-[-0.03em]">
            <Lambang className="size-11 shrink-0" />
            Reka Invitation
          </p>
          <p className="mt-4 max-w-[34ch] text-white/85">
            <Ringkas hp="Sampai ketemu di hari bahagiamu.">
              Undangan digital sesuai seleramu. Sampai ketemu di hari bahagiamu.
            </Ringkas>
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
        <nav aria-label="Menu bawah">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-4 lg:gap-x-12">
            {MENU.map(({ href, label, Ikon }) => (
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
