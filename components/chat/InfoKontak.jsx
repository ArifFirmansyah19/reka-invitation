"use client";

import { ChevronRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import FotoProfil from "@/components/admin/FotoProfil";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";

const tanggal = (w) =>
  new Date(w).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// Dibuka admin: siapa pelanggannya dan undangan apa saja yang dipesan
function InfoPelanggan({ orang, wa, status }) {
  return (
    <>
      <div className="flex flex-col items-center text-center">
        <FotoProfil pengguna={orang} className="size-24 text-4xl" />
        <p className="mt-3 text-2xl font-bold tracking-[-0.03em]">
          {orang.nama}
        </p>
        <p className="text-redup">{status}</p>
      </div>
      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 rounded-xl bg-kabut p-4">
        <dt className="text-redup">Email</dt>
        <dd className="font-semibold wrap-anywhere">{orang.email}</dd>
        <dt className="text-redup">WhatsApp</dt>
        <dd className="font-semibold">
          {orang.whatsapp ? `+${orang.whatsapp}` : "Belum diisi"}
        </dd>
        <dt className="text-redup">Daftar sejak</dt>
        <dd className="font-semibold">{tanggal(orang.sejak)}</dd>
      </dl>
      <h3 className="mt-6 mb-1 font-bold">Undangannya</h3>
      {orang.undangan.length ? (
        <ul>
          {orang.undangan.map((u) => (
            <li key={u.id} className="border-b border-garis last:border-0">
              <Link
                href={`/admin/pesanan/${u.nomor}`}
                className={`flex min-h-14 items-center gap-3 py-2 hover:text-ceri ${FOKUS}`}
              >
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate font-semibold">{u.nama}</span>
                  <span className="text-sm text-redup">
                    No. {u.nomor}, {u.lunas ? "lunas" : "belum lunas"}
                  </span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  size={20}
                  className="shrink-0 text-redup"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-redup">Belum memesan undangan.</p>
      )}
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-6 w-full ${gayaTombol("garis")}`}
        >
          <MessageCircle aria-hidden="true" size={19} />
          Buka WhatsApp
        </a>
      )}
    </>
  );
}

// Dibuka pelanggan: admin yang membalas dan cara lain menghubunginya
function InfoAdmin({ admin, kontak }) {
  return (
    <>
      <p className="text-redup">
        Pesanmu dibaca semua admin. Yang membalas tertulis di atas pesannya.
        Foto dan dokumen terhapus otomatis setelah 3 hari, jadi unduh dulu yang
        penting.
      </p>
      <ul className="mt-3">
        {admin.map((a, i) => (
          <li
            key={i}
            className="flex items-center gap-3 border-b border-garis py-3 last:border-0"
          >
            <FotoProfil pengguna={a} className="size-12 text-lg" />
            <span className="leading-tight">
              <span className="block font-bold">{a.nama}</span>
              <span
                className={`text-sm ${a.online ? "font-semibold text-hijau" : "text-redup"}`}
              >
                {a.online ? "Sedang online" : "Sedang tidak online"}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {kontak.length > 0 && (
        <>
          <h3 className="mt-5 mb-3 font-bold">Lewat WhatsApp</h3>
          <div className="grid gap-3">
            {kontak.map((k) => (
              <a
                key={k.href}
                href={k.href}
                target="_blank"
                rel="noopener noreferrer"
                className={gayaTombol("garis")}
              >
                <MessageCircle
                  aria-hidden="true"
                  size={19}
                  className="text-hijau"
                />
                {k.nama || `Admin ${k.nomor}`}
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function InfoKontak({
  orang,
  admin,
  kontak,
  wa,
  status,
  onTutup,
}) {
  return (
    <Jendela judul="Info kontak" onTutup={onTutup}>
      {orang ? (
        <InfoPelanggan orang={orang} wa={wa} status={status} />
      ) : (
        <InfoAdmin admin={admin} kontak={kontak} />
      )}
    </Jendela>
  );
}
