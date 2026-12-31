"use client";

import {
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  ChevronDown,
  CircleUser,
  ExternalLink,
  Menu,
  MessageCircle,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS } from "@/components/landing/gaya";
import { jagaTautan } from "@/lib/browser";
import FotoProfil from "./FotoProfil";
import JagaSesi from "./JagaSesi";
import MenuSamping from "./MenuSamping";
import Ditolak from "./Ditolak";
import TombolKeluar from "./TombolKeluar";
import Pulihkan from "@/components/studio/Pulihkan";
import { KABAR_CHAT, bukaSinyal } from "@/lib/sinyal";
import {
  AREA,
  LAINNYA,
  aktif,
  didalam,
  mengedit,
  obrolan,
  setinggiLayar,
} from "./menu";
import { useSubmenu } from "./useSubmenu";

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

function ButirSamping({
  m: { href, nama, Ikon, grup },
  jalur,
  className = "",
  kini = aktif(jalur, href),
  onClick,
  children,
}) {
  const Bungkus = grup ? "button" : Link;
  return (
    <Bungkus
      {...(grup ? { type: "button" } : { href })}
      onClick={onClick}
      aria-current={kini && !grup ? "page" : undefined}
      className={`flex min-h-10 items-center gap-3 rounded px-3 py-1.5 text-left leading-tight font-semibold ${FOKUS} ${
        kini ? "bg-ceri text-white" : "text-tinta hover:bg-kabut"
      } ${className}`}
    >
      <Ikon aria-hidden="true" size={19} strokeWidth={2} className="shrink-0" />
      {nama}
      {children}
    </Bungkus>
  );
}

// Menu yang punya submenu. Namanya membuka halaman dan submenunya, panahnya
// hanya submenunya. Yang berupa grup tidak punya halaman sendiri.
function Cabang({ m, jalur }) {
  const [buka, setBuka] = useSubmenu(m, jalur);
  const id = useId();
  const disini = m.grup || aktif(jalur, m.href);
  // Saat tertutup, barisnya ditandai kalau halamannya ada di dalamnya
  const kini = aktif(jalur, m.href) || (!buka && didalam(jalur, m));
  return (
    <>
      <div className="relative">
        <ButirSamping
          m={m}
          jalur={jalur}
          kini={kini}
          className="w-full cursor-pointer pr-11"
          onClick={() => setBuka(disini ? !buka : true)}
        />
        <button
          type="button"
          aria-label={`Submenu ${m.nama}`}
          aria-expanded={buka}
          aria-controls={id}
          onClick={() => setBuka(!buka)}
          className={`absolute inset-y-0 right-0 grid w-10 cursor-pointer place-items-center rounded ${FOKUS} ${kini ? "text-white" : "text-redup hover:text-tinta"}`}
        >
          <ChevronDown
            aria-hidden="true"
            size={18}
            className={`transition-transform ${buka ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      <div
        id={id}
        inert={!buka}
        className={`grid transition-[grid-template-rows] duration-200 ${buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="my-1 ml-5 border-l border-garis pl-2">
            {m.anak.map((a) => (
              <ButirSamping key={a.href} m={a} jalur={jalur} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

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
                .map((m) =>
                  m.anak ? (
                    <Cabang key={m.href} m={m} jalur={jalur} />
                  ) : (
                    <ButirSamping key={m.href} m={m} jalur={jalur}>
                      {m.href === NOTIF && (
                        <Angka n={notif} className="ml-auto" />
                      )}
                      {m.href === area.chat && (
                        <Angka n={chat} className="ml-auto" />
                      )}
                    </ButirSamping>
                  ),
                )}
            </div>
          ))}
      </nav>
    </aside>
  );
}

const PILIHAN = `flex min-h-12 w-full items-center gap-3 rounded px-3 font-semibold hover:bg-kabut active:bg-kabut lg:min-h-11 ${FOKUS}`;

// Foto profil di kanan atas membuka jendela kecil ini, baru dari situ pindah
// halaman.
function MenuAkun({ area, jalur, pengguna, className, children }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef(null);
  const tombol = useRef(null);
  const id = useId();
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
  const tujuan = ({ href, nama, Ikon, kelas = "" }) => (
    <Link
      key={href}
      href={href}
      aria-current={aktif(jalur, href) ? "page" : undefined}
      onClick={tutup}
      className={`${PILIHAN} ${kelas}`}
    >
      <Ikon aria-hidden="true" size={19} />
      {nama}
    </Link>
  );
  return (
    <div ref={ref} className="relative">
      <button
        ref={tombol}
        type="button"
        aria-label={`Menu akun ${pengguna.nama || pengguna.email}`}
        aria-expanded={buka}
        aria-controls={id}
        onClick={() => setBuka(!buka)}
        className={`cursor-pointer ${className(buka)} ${FOKUS}`}
      >
        {children(buka)}
      </button>
      {buka && (
        <div
          id={id}
          className="absolute top-full right-0 z-30 mt-2 max-h-[calc(100dvh-10.5rem)] w-72 origin-top-right overflow-y-auto rounded-2xl border border-garis bg-white p-2 shadow-[0_18px_40px_-16px_rgb(31_27_29/0.35)] motion-safe:animate-muncul lg:max-h-[calc(100dvh-5rem)] lg:w-64 lg:rounded-lg"
        >
          <div className="mb-2 border-b border-garis px-3 pt-1.5 pb-3">
            <p className="truncate font-bold lg:hidden">
              {pengguna.nama || pengguna.email}
            </p>
            <p className="truncate text-sm text-redup">{pengguna.email}</p>
          </div>
          {tujuan({ href: area.akun, nama: "Akun saya", Ikon: CircleUser })}
          {pengguna.peran !== "pengguna" &&
            tujuan({ ...area.lintas, Ikon: ArrowLeftRight })}
          {tujuan({
            href: "/",
            nama: "Buka website",
            Ikon: ExternalLink,
            kelas: "web-laptop:hidden",
          })}
          <TombolKeluar className={`text-ceri ${PILIHAN}`} />
        </div>
      )}
    </div>
  );
}

// Bar atas di laptop. Menunya sudah ada di samping, jadi isinya akun saja.
const BarLaptop = (props) => (
  <header className="sticky top-0 z-20 hidden h-16 items-center justify-end border-b border-garis bg-white px-8 lg:flex">
    <MenuAkun
      {...props}
      className={(buka) =>
        `-mr-2 flex min-h-12 items-center gap-2.5 rounded-full py-1 pr-3 pl-1 font-semibold transition-colors hover:bg-kabut ${buka ? "bg-kabut" : ""}`
      }
    >
      {(buka) => (
        <>
          <FotoProfil pengguna={props.pengguna} className="size-10" />
          <span className="max-w-48 truncate">
            {props.pengguna.nama || props.pengguna.email}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={18}
            className={`transition-transform ${buka ? "rotate-180" : ""}`}
          />
        </>
      )}
    </MenuAkun>
  </header>
);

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
            <MenuAkun
              area={area}
              jalur={jalur}
              pengguna={pengguna}
              className={(buka) =>
                `grid size-12 place-items-center rounded-full active:bg-tinta/10 ${buka ? "bg-tinta/10" : ""}`
              }
            >
              {() => <FotoProfil pengguna={pengguna} className="size-10" />}
            </MenuAkun>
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

const KUNCI_MENU = "reka-kenal-menu";

function MenuBawah({ area, jalur, pengguna, angka }) {
  const [buka, setBuka] = useState(false);
  // Sekali saja, sampai menunya pernah dibuka
  const [kenalkan, setKenalkan] = useState(false);
  useEffect(() => {
    try {
      setKenalkan(!localStorage.getItem(KUNCI_MENU));
    } catch {}
  }, []);
  const tutup = useCallback(() => setBuka(false), []);
  const bukaMenu = () => {
    setBuka(true);
    setKenalkan(false);
    try {
      localStorage.setItem(KUNCI_MENU, "ya");
    } catch {}
  };
  const tab = (m) => (
    <Tab
      key={m.href}
      href={m.href}
      nama={m.pendek ?? m.nama}
      Ikon={m.Ikon}
      menyala={didalam(jalur, m)}
    />
  );
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-20 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_12px_rgb(31_27_29/0.08)] lg:hidden"
    >
      <div className="mx-auto grid h-19 max-w-lg grid-cols-5">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={buka}
          onClick={bukaMenu}
          className={`group relative flex cursor-pointer flex-col items-center justify-center gap-1 text-xs font-semibold text-redup ${FOKUS}`}
        >
          <span className="grid h-8 w-15 place-items-center rounded-full group-active:bg-tinta/10">
            <Menu aria-hidden="true" size={23} strokeWidth={2.2} />
          </span>
          Menu
          <Angka
            n={Object.values(angka).reduce((a, b) => a + (b || 0), 0)}
            className="absolute top-1.5 right-[18%]"
          />
          {kenalkan && (
            <span className="absolute left-2 bottom-full mb-2 w-max max-w-56 rounded-xl rounded-bl-sm bg-tinta px-3.5 py-2.5 text-left text-sm leading-snug text-white shadow-[0_10px_24px_-10px_rgb(31_27_29/0.6)] motion-safe:animate-muncul">
              Semua menu ada di sini
            </span>
          )}
        </button>
        {area.tab.slice(0, 1).map(tab)}
        <Link
          href={area.buat}
          aria-label="Buat undangan"
          aria-current={jalur === area.buat ? "page" : undefined}
          className={`grid size-14 place-items-center self-center justify-self-center rounded-2xl bg-ceri text-white transition-transform active:scale-95 ${FOKUS}`}
        >
          <Plus aria-hidden="true" size={28} strokeWidth={2.4} />
        </Link>
        {area.tab.slice(1).map(tab)}
      </div>
      {buka && (
        <MenuSamping
          area={area}
          jalur={jalur}
          pengguna={pengguna}
          angka={angka}
          onTutup={tutup}
        />
      )}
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
    // Sekaligus tanda sedang online untuk lawan bicaranya
    const hadir = setInterval(
      () =>
        !document.hidden &&
        fetch(`/api/chat/ringkas?admin=${admin ? 1 : 0}`, {
          cache: "no-store",
        }).catch(() => {}),
      60000,
    );
    return () => {
      batal = true;
      clearTimeout(jeda);
      clearInterval(hadir);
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
    let ditinggal = 0;
    const pesan = (e) => e.data === "reka-notif" && router.refresh();
    const kembali = () => {
      if (!admin) return;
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
      <JagaSesi />
      <Ditolak jalur={jalur} />
      <Pulihkan jalur={jalur} admin={bagian === "admin"} />
      <Samping
        area={area}
        jalur={jalur}
        pengguna={pengguna}
        notif={notif}
        chat={chatBaru}
      />
      <BarLaptop area={area} jalur={jalur} pengguna={pengguna} />
      {/* Obrolan yang terbuka punya barnya sendiri, seperti WhatsApp */}
      {!obrolan(jalur) && (
        <BarAtas
          area={area}
          jalur={jalur}
          pengguna={pengguna}
          notif={notif}
          chat={chatBaru}
        />
      )}
      <main
        className={`mx-auto w-full max-w-[1180px] overflow-x-clip px-4 md:px-8 ${
          penuh
            ? `lg:h-[calc(100dvh-4rem)] lg:py-7 *:h-full ${tanpaMenu ? "h-dvh pb-3" : "pb-[calc(0.75rem+env(safe-area-inset-bottom))] h-[calc(100dvh-8.75rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))]"}`
            : "pt-2 pb-[calc(10rem+env(safe-area-inset-bottom))] lg:pt-8 lg:pb-16"
        }`}
      >
        {children}
      </main>
      {!tanpaMenu && (
        <MenuBawah
          area={area}
          jalur={jalur}
          pengguna={pengguna}
          angka={{ [NOTIF]: notif, [area.chat]: chatBaru }}
        />
      )}
    </div>
  );
}
