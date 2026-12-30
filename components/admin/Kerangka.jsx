"use client";

import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  ChevronDown,
  CircleUser,
  ExternalLink,
  MessageCircle,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS } from "@/components/landing/gaya";
import { jagaTautan } from "@/lib/browser";
import FotoProfil from "./FotoProfil";
import TombolKeluar from "./TombolKeluar";
import { KABAR_CHAT, bukaSinyal } from "@/lib/sinyal";
import { AREA, LAINNYA, aktif, mengedit, obrolan, setinggiLayar } from "./menu";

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

// Menu samping di laptop. Akun dan tombol keluar ada di bar kanan atas.
function Samping({ area, jalur, pengguna, notif, chat }) {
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
              {k.isi
                .filter(
                  (m) =>
                    m.href !== area.akun &&
                    (m.href !== area.chat || chat !== undefined),
                )
                .map(({ href, nama, Ikon }) => (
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
                    {href === area.chat && (
                      <Angka n={chat} className="ml-auto" />
                    )}
                  </Link>
                ))}
            </div>
          ))}
      </nav>
    </aside>
  );
}

const PILIHAN = `flex min-h-11 w-full items-center gap-3 rounded px-3 font-semibold hover:bg-kabut ${FOKUS}`;

// Bar atas di laptop. Foto dan namanya membuka menu akun.
function BarLaptop({ area, jalur, pengguna }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef(null);
  const tombol = useRef(null);
  useEffect(() => {
    if (!buka) return;
    const luar = (e) => !ref.current?.contains(e.target) && setBuka(false);
    const tekan = (e) => {
      if (e.key !== "Escape") return;
      setBuka(false);
      tombol.current?.focus();
    };
    document.addEventListener("pointerdown", luar);
    document.addEventListener("focusin", luar);
    document.addEventListener("keydown", tekan);
    return () => {
      document.removeEventListener("pointerdown", luar);
      document.removeEventListener("focusin", luar);
      document.removeEventListener("keydown", tekan);
    };
  }, [buka]);
  const tutup = () => setBuka(false);
  return (
    <header className="sticky top-0 z-20 hidden h-16 items-center justify-end border-b border-garis bg-white px-8 lg:flex">
      <div ref={ref} className="relative">
        <button
          ref={tombol}
          type="button"
          aria-expanded={buka}
          aria-controls="menu-akun"
          onClick={() => setBuka(!buka)}
          className={`-mr-2 flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full py-1 pr-3 pl-1 font-semibold transition-colors hover:bg-kabut ${buka ? "bg-kabut" : ""} ${FOKUS}`}
        >
          <FotoProfil pengguna={pengguna} className="size-10" />
          <span className="max-w-48 truncate">
            {pengguna.nama || pengguna.email}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={18}
            className={`transition-transform ${buka ? "rotate-180" : ""}`}
          />
        </button>
        {buka && (
          <div
            id="menu-akun"
            className="absolute top-full right-0 mt-2 w-64 rounded-lg border border-garis bg-white p-2 shadow-[0_18px_40px_-16px_rgb(31_27_29/0.35)] motion-safe:animate-muncul"
          >
            <p className="mb-2 truncate border-b border-garis px-3 pt-1.5 pb-3 text-sm text-redup">
              {pengguna.email}
            </p>
            <Link
              href={area.akun}
              aria-current={aktif(jalur, area.akun) ? "page" : undefined}
              onClick={tutup}
              className={PILIHAN}
            >
              <CircleUser aria-hidden="true" size={19} />
              Akun saya
            </Link>
            {pengguna.peran !== "pengguna" && (
              <Link href={area.lintas.href} onClick={tutup} className={PILIHAN}>
                <ArrowLeftRight aria-hidden="true" size={19} />
                {area.lintas.nama}
              </Link>
            )}
            <Link href="/" onClick={tutup} className={PILIHAN}>
              <ExternalLink aria-hidden="true" size={19} />
              Buka website
            </Link>
            <TombolKeluar className={`text-ceri ${PILIHAN}`} />
          </div>
        )}
      </div>
    </header>
  );
}

function BarAtas({ area, jalur, pengguna, notif, chat }) {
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
            {chat !== undefined && (
              <Link
                href={area.chat}
                aria-label={chat ? `Chat, ${chat} belum dibaca` : "Chat"}
                className={`relative grid size-12 place-items-center rounded-full active:bg-tinta/10 ${FOKUS}`}
              >
                <MessageCircle aria-hidden="true" size={24} />
                <Angka n={chat} className="absolute top-1 right-0.5" />
              </Link>
            )}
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

// Angka chat yang belum dibaca, langsung berubah begitu ada pesan. Halaman chat
// yang sedang terbuka ikut diberi tahu.
function useChat(chat, admin) {
  const [baru, setBaru] = useState(chat?.baru);
  const { alamat, kunci, topik } = chat ?? {};
  useEffect(() => {
    if (!topik) return;
    let batal = false;
    let jeda;
    const tutup = bukaSinyal({ alamat, kunci, topik }, () => {
      window.dispatchEvent(new Event(KABAR_CHAT));
      clearTimeout(jeda);
      jeda = setTimeout(async () => {
        const d = await fetch(`/api/chat/ringkas?admin=${admin ? 1 : 0}`, {
          cache: "no-store",
        })
          .then((r) => r.json())
          .catch(() => null);
        if (!batal && d) setBaru(d.baru);
      }, 700);
    });
    return () => {
      batal = true;
      clearTimeout(jeda);
      tutup();
    };
  }, [alamat, kunci, topik, admin]);
  return chat ? baru : undefined;
}

// Laptop: menu di samping. HP: bar atas dan menu bawah seperti aplikasi.
// notif hanya diisi di halaman admin: jumlah kabar yang belum dibaca. chat:
// sambungan dan jumlah chat baru, atau null kalau tidak punya chat.
export default function Kerangka({
  bagian = "admin",
  pengguna,
  notif,
  chat = null,
  children,
}) {
  const area = AREA[bagian];
  const jalur = usePathname();
  const router = useRouter();
  const admin = notif !== undefined;
  const chatBaru = useChat(chat, admin);
  const penuh = setinggiLayar(jalur);
  const tanpaMenu = obrolan(jalur) || mengedit(jalur);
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
      <Samping
        area={area}
        jalur={jalur}
        pengguna={pengguna}
        notif={notif}
        chat={chatBaru}
      />
      <BarLaptop area={area} jalur={jalur} pengguna={pengguna} />
      <BarAtas
        area={area}
        jalur={jalur}
        pengguna={pengguna}
        notif={notif}
        chat={chatBaru}
      />
      <main
        className={`mx-auto w-full max-w-[1180px] overflow-x-clip px-4 md:px-8 ${
          penuh
            ? `pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:h-[calc(100dvh-4rem)] lg:py-7 *:h-full ${tanpaMenu ? "h-[calc(100dvh-4rem-env(safe-area-inset-top))]" : "h-[calc(100dvh-8.75rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))]"}`
            : "pt-2 pb-[calc(10rem+env(safe-area-inset-bottom))] lg:pt-8 lg:pb-16"
        }`}
      >
        {children}
      </main>
      {!tanpaMenu && <MenuBawah area={area} jalur={jalur} />}
    </div>
  );
}
