import Link from "next/link";
import { Lambang } from "./Logo";
import { FOKUS, WADAH } from "./gaya";

const HALAMAN = [
  { href: "/#tema", label: "Semua tema" },
  { href: "/#demo", label: "Coba demo" },
  { href: "/#cara", label: "Cara pesan" },
  { href: "/#booth", label: "RekaBooth" },
  { href: "/#harga", label: "Harga" },
];

const TAUTAN_FOOTER = `inline-flex min-h-11 cursor-pointer items-center text-lg font-semibold decoration-2 underline-offset-[5px] hover:underline ${FOKUS}`;

// Bentuknya amplop: bagian merah di atasnya jadi tutup, logo Reka jadi segelnya
export default function Footer({ whatsapp, onChat }) {
  return (
    <footer className="relative overflow-hidden bg-[#FFC2CC] text-[#5C0A22]">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="-mt-px block h-[clamp(84px,13vw,190px)] w-full"
      >
        <path d="M0 0h100L50 100z" fill="#B80F3A" />
      </svg>
      <Lambang
        latar="#8A0A2B"
        sudut={32}
        className="absolute top-[calc(clamp(84px,13vw,190px)-clamp(56px,6.5vw,88px))] left-1/2 size-[clamp(80px,9vw,124px)] -translate-x-1/2 -rotate-6"
      />

      <div
        className={`${WADAH} grid gap-x-16 gap-y-10 pt-16 md:grid-cols-[1.4fr_1fr] lg:pt-20`}
      >
        <p className="max-w-[16ch] text-[clamp(32px,4vw,56px)] leading-[1.05] font-bold tracking-[-0.035em]">
          Sampai ketemu di hari bahagiamu.
        </p>
        <nav aria-label="Menu bawah" className="grid grid-cols-2 gap-x-6">
          <ul>
            {HALAMAN.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={TAUTAN_FOOTER}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <ul>
            {onChat && (
              <li>
                <button
                  type="button"
                  onClick={onChat}
                  className={TAUTAN_FOOTER}
                >
                  Chat admin
                </button>
              </li>
            )}
            {whatsapp && (
              <li>
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={TAUTAN_FOOTER}
                >
                  WhatsApp
                </a>
              </li>
            )}
            <li>
              <Link href="/login" className={TAUTAN_FOOTER}>
                Masuk
              </Link>
            </li>
            <li>
              <Link href="/aplikasi" className={TAUTAN_FOOTER}>
                Pasang aplikasi
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <p className="mt-12 px-[3vw] pb-28 text-center text-[13.2vw] leading-none font-extrabold tracking-[-0.06em] whitespace-nowrap text-ceri">
        Reka Invitation
      </p>
    </footer>
  );
}
