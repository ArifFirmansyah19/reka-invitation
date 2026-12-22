"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const MENU = [
  { href: "/user", label: "Undangan Saya" },
  { href: "/user/buat", label: "Buat Undangan" },
  { href: "/user/tamu", label: "Daftar Tamu & Kehadiran" },
  { href: "/user/pesanan", label: "Pesanan & Pengiriman" },
];

export default function UserLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
    router.refresh();
  };

  const currentTitle =
    MENU.find((item) => item.href === pathname)?.label || "Undangan Saya";

  return (
    <div className="min-h-screen bg-[#eef3ef] text-stone-800">
      {/* Gelap tipis di belakang menu saat dibuka di HP */}
      {openMenu && (
        <div
          onClick={() => setOpenMenu(false)}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      {/* Menu Samping: selalu tampil di layar lebar, tombol garis tiga di HP */}
      <aside
        className={`fixed top-0 left-0 z-40 flex h-full w-64 flex-col justify-between bg-gradient-to-b from-[#13291e] to-[#1e4230] p-6 text-[#f7f5ef] transition-transform duration-200 lg:translate-x-0 ${
          openMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-sm font-semibold">
                R
              </span>
              <span className="text-base font-semibold tracking-tight">
                reka.id
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setOpenMenu(false)}
              aria-label="Tutup menu"
              className="rounded-lg px-2 py-1 text-sm text-emerald-100/80 hover:bg-white/10 lg:hidden"
            >
              ✕
            </button>
          </div>

          <nav className="mt-8 space-y-1.5">
            {MENU.map((item) => {
              const aktif = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenMenu(false)}
                  className={`block rounded-xl px-4 py-2.5 text-sm transition ${
                    aktif
                      ? "bg-[#faf8f3] font-medium text-[#142c20]"
                      : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/15 pt-4 text-sm">
          <Link
            href="/"
            className="block rounded-xl px-4 py-2 text-emerald-100/80 hover:bg-white/10 hover:text-white"
          >
            Halaman Depan
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-xl px-4 py-2 text-left text-rose-200 hover:bg-white/10"
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* Isi Halaman */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-[#193526]/10 bg-[#faf8f3]/95 px-4 py-4 backdrop-blur sm:px-8">
          <div className="flex w-full items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpenMenu(true)}
                aria-label="Buka menu"
                className="flex h-9 w-9 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-[#193526]/15 bg-[#e7efe9] text-[#193526] lg:hidden"
              >
                <span className="h-[1.5px] w-4 bg-current" />
                <span className="h-[1.5px] w-4 bg-current" />
                <span className="h-[1.5px] w-4 bg-current" />
              </button>

              <h1 className="truncate text-base font-semibold text-stone-900 sm:text-lg">
                {currentTitle}
              </h1>
            </div>

            <Link
              href="/user/buat"
              className="shrink-0 rounded-xl bg-[#193526] px-4 py-2 text-xs font-medium text-[#faf8f3] transition hover:bg-[#244c37] sm:text-sm"
            >
              Buat Undangan
            </Link>
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
