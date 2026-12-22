"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan & Orderan" },
  { href: "/admin/transaksi", label: "Riwayat Transaksi" },
  { href: "/admin/resi", label: "Kirim Resi" },
  { href: "/admin/manual", label: "Buat Undangan Manual" },
  { href: "/admin/live", label: "Undangan Live" },
  { href: "/admin/pengguna", label: "Kelola Akun Pengguna" },
  { href: "/admin/template", label: "Template & Paket" },
  { href: "/admin/bantuan", label: "Bantuan / Tiket Klien" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#eef3ef] text-stone-800">
      {/* BACKDROP MOBILE */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-[#0d1c14]/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* SIDEBAR: TETAP DI DESKTOP, HAMBURGER DI MOBILE */}
      <aside
        className={`fixed top-0 left-0 z-40 flex h-full w-64 flex-col justify-between bg-gradient-to-b from-[#11241a] via-[#173325] to-[#1e4230] p-5 text-white transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-xs font-semibold text-white">
                R
              </span>
              <div>
                <p className="text-sm font-semibold tracking-tight text-white">
                  reka.id
                </p>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#e5c98b]">
                  Admin
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu"
              className="rounded-lg p-1.5 text-emerald-100/70 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              ✕
            </button>
          </div>

          <nav className="mt-7 flex-1 space-y-1 overflow-y-auto pr-0.5">
            {ADMIN_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-xl px-3.5 py-2.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#faf8f3] text-[#142c20] shadow-2xs"
                      : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-4 space-y-1.5 border-t border-white/12 pt-4">
          <Link
            href="/"
            className="block rounded-xl px-3.5 py-2 text-xs text-emerald-100/75 transition hover:bg-white/10 hover:text-white"
          >
            ← Beranda
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-xl border border-white/15 px-3.5 py-2 text-left text-xs font-medium text-rose-200 transition hover:bg-rose-500/15"
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* AREA KONTEN UTAMA */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-[#193526]/12 bg-[#faf8f3]/92 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Tombol Hamburger di Mobile */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu"
                className="flex h-9 w-9 flex-col items-center justify-center gap-1 rounded-xl border border-[#193526]/15 bg-[#e8f0eb] text-[#193526] transition hover:bg-[#dce8e0] lg:hidden"
              >
                <span className="h-[1.5px] w-4 rounded-full bg-current" />
                <span className="h-[1.5px] w-4 rounded-full bg-current" />
                <span className="h-[1.5px] w-4 rounded-full bg-current" />
              </button>

              <h1 className="text-sm font-semibold tracking-tight text-stone-900 sm:text-base">
                {ADMIN_NAV.find((n) => n.href === pathname)?.label ||
                  "Ringkasan & Orderan"}
              </h1>
            </div>

            <Link
              href="/admin/manual"
              className="rounded-xl bg-[#193526] px-4 py-2 text-xs font-medium text-[#faf8f3] transition hover:bg-[#234a36]"
            >
              + Undangan Manual
            </Link>
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
