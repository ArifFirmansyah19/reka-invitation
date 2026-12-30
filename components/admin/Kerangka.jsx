"use client";

import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  ExternalLink,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS } from "@/components/landing/gaya";
import { jagaTautan } from "@/lib/browser";
import FotoProfil from "./FotoProfil";
import TombolKeluar from "./TombolKeluar";
import { AREA, LAINNYA, aktif } from "./menu";

const BARIS = `flex min-h-11 w-full items-center gap-3 rounded px-3 font-semibold hover:bg-kabut ${FOKUS}`;

const NOTIF = "/admin/notifikasi";

// Angka merah di lonceng dan di menu samping
const Angka = ({ n, className = "" }) =>
  n > 0 && (
    <span
      className={`grid h-5 min-w-5 place-items-center rounded-full bg-ceri px-1 text-xs leading-none font-bold text-white ring-2 ring-white ${className}`}
    >
      {n > 99 ? "99+" : n}
      <span className="sr-only"> baru</span>
    </span>
  );

const Merek = ({ href }) => (
  <Link
    href={href}
    className={`inline-flex items-center gap-2.5 rounded text-xl font-bold tracking-[-0.03em] ${FOKUS}`}
  >
    <Lambang className="size-9" />
    Reka
  </Link>
);

// Menu samping di laptop
function Samping({ area, jalur, pengguna, notif }) {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-garis bg-white p-4 lg:flex">
      <div className="px-3 pt-2 pb-6">
        <Merek href={area.beranda} />
      </div>
      <nav aria-label={area.label} className="flex-1 overflow-y-auto">
        {area.menu
          .filter((k) => !k.pemilik || pengguna.peran === "pemilik")
          .map((k, i) => (
            <div key={i} className="mb-4">
              {k.nama && (
                <p className="px-3 pb-1.5 text-sm text-redup">{k.nama}</p>
              )}
              {k.isi.map(({ href, nama, Ikon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={aktif(jalur, href) ? "page" : undefined}
                  className={`flex min-h-10 items-center gap-3 rounded px-3 font-semibold ${FOKUS} ${
                    aktif(jalur, href)
                      ? "bg-ceri text-white"
                      : "text-tinta hover:bg-kabut"
                  }`}
                >
                  <Ikon aria-hidden="true" size={19} strokeWidth={2} />
                  {nama}
                  {href === NOTIF && <Angka n={notif} className="ml-auto" />}
                </Link>
              ))}
            </div>
          ))}
      </nav>
      <div className="border-t border-garis pt-4">
        <Link
          href={area.akun}
          className={`mb-1 flex items-center gap-3 rounded px-3 py-2 hover:bg-kabut ${FOKUS}`}
        >
          <FotoProfil pengguna={pengguna} className="size-10" />
          <span className="min-w-0">
            <span className="block truncate font-semibold">
              {pengguna.nama || pengguna.email}
            </span>
            <span className="block text-sm text-redup">Profil saya</span>
          </span>
        </Link>
        {pengguna.peran !== "pengguna" && (
          <Link href={area.lintas.href} className={BARIS}>
            <ArrowLeftRight aria-hidden="true" size={19} />
            {area.lintas.nama}
          </Link>
        )}
        <Link href="/" className={BARIS}>
          <ExternalLink aria-hidden="true" size={19} />
          Buka website
        </Link>
        <TombolKeluar className={BARIS} />
      </div>
    </aside>
  );
}

function BarAtas({ area, jalur, pengguna, notif }) {
  const { judul, kembali } = area.barAtas(jalur);
  return (
    <header className="sticky top-0 z-20 bg-kabut pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex h-16 items-center gap-1 px-4">
        {kembali && (
          <Link
            href={kembali}
            aria-label="Kembali"
            className={`-ml-2 grid size-12 place-items-center rounded-full active:bg-tinta/10 ${FOKUS}`}
          >
            <ArrowLeft aria-hidden="true" size={24} />
          </Link>
        )}
        {jalur === area.beranda ? (
          <Merek href={area.beranda} />
        ) : (
          <p
            aria-hidden="true"
            className={`truncate font-bold tracking-[-0.025em] ${kembali ? "text-xl" : "text-[26px]"}`}
          >
            {judul}
          </p>
        )}
        {/* Halaman Akun dan Lainnya sudah menampilkan fotonya sendiri */}
        {!kembali && ![LAINNYA, area.akun].includes(jalur) && (
          <div className="ml-auto flex items-center gap-1">
            {notif !== undefined && (
              <Link
                href={NOTIF}
                aria-label={notif ? `Notifikasi, ${notif} baru` : "Notifikasi"}
                className={`relative grid size-12 place-items-center rounded-full active:bg-tinta/10 ${FOKUS}`}
              >
                <Bell aria-hidden="true" size={24} />
                <Angka n={notif} className="absolute top-1 right-0.5" />
              </Link>
            )}
            <Link
              href={area.akun}
              aria-label="Profil saya"
              className={`rounded-full ${FOKUS}`}
            >
              <FotoProfil pengguna={pengguna} className="size-10" />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

function Tab({ href, nama, Ikon, menyala }) {
  return (
    <Link
      href={href}
      aria-current={menyala ? "page" : undefined}
      className={`group flex flex-col items-center justify-center gap-1 text-xs font-semibold ${FOKUS} ${
        menyala ? "text-tinta" : "text-redup"
      }`}
    >
      <span
        className={`grid h-8 w-15 place-items-center rounded-full group-active:bg-tinta/10 ${
          menyala ? "bg-ceri-lembut text-ceri" : ""
        }`}
      >
        <Ikon aria-hidden="true" size={22} strokeWidth={menyala ? 2.4 : 2} />
      </span>
      {nama}
    </Link>
  );
}

function MenuBawah({ area, jalur }) {
  const { kembali } = area.barAtas(jalur);
  const tab = ({ href, nama, pendek, Ikon }) => (
    <Tab
      key={href}
      href={href}
      nama={pendek ?? nama}
      Ikon={Ikon}
      menyala={aktif(jalur, href) || kembali === href}
    />
  );
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-20 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_12px_rgb(31_27_29/0.08)] lg:hidden"
    >
      <div className="mx-auto grid h-19 max-w-lg grid-cols-5">
        {area.tab.slice(0, 2).map(tab)}
        <Link
          href={area.buat}
          aria-label="Buat undangan"
          aria-current={jalur === area.buat ? "page" : undefined}
          className={`grid size-14 place-items-center self-center justify-self-center rounded-2xl bg-ceri text-white transition-transform active:scale-95 ${FOKUS}`}
        >
          <Plus aria-hidden="true" size={28} strokeWidth={2.4} />
        </Link>
        {area.tab.slice(2).map(tab)}
      </div>
    </nav>
  );
}

// Laptop: menu di samping. HP: bar atas dan menu bawah seperti aplikasi.
// notif hanya diisi di halaman admin: jumlah kabar yang belum dibaca.
export default function Kerangka({
  bagian = "admin",
  pengguna,
  notif,
  children,
}) {
  const area = AREA[bagian];
  const jalur = usePathname();
  const router = useRouter();
  const admin = notif !== undefined;
  // Ada kabar baru, atau aplikasinya dibuka lagi: isi halamannya diperbarui
  useEffect(() => {
    if (!admin) return;
    let ditinggal = 0;
    const pesan = (e) => e.data === "reka-notif" && router.refresh();
    const kembali = () => {
      if (document.hidden) ditinggal = Date.now();
      else if (ditinggal && Date.now() - ditinggal > 60000) router.refresh();
    };
    navigator.serviceWorker?.addEventListener("message", pesan);
    document.addEventListener("visibilitychange", kembali);
    return () => {
      navigator.serviceWorker?.removeEventListener("message", pesan);
      document.removeEventListener("visibilitychange", kembali);
    };
  }, [admin, router]);
  // Didahulukan dari Link supaya halamannya tidak sempat dibuka di aplikasi
  useEffect(() => {
    document.addEventListener("click", jagaTautan, true);
    return () => document.removeEventListener("click", jagaTautan, true);
  }, []);
  return (
    <div data-aplikasi className="min-h-dvh lg:pl-64">
      <Samping area={area} jalur={jalur} pengguna={pengguna} notif={notif} />
      <BarAtas area={area} jalur={jalur} pengguna={pengguna} notif={notif} />
      <main className="mx-auto w-full overflow-x-clip max-w-[1180px] px-4 pt-2 pb-[calc(10rem+env(safe-area-inset-bottom))] md:px-8 lg:pt-10 lg:pb-16">
        {children}
      </main>
      <MenuBawah area={area} jalur={jalur} />
    </div>
  );
}
