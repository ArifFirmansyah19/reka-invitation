import { ChevronRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import IkonWa from "@/components/IkonWa";
import { FOKUS } from "@/components/landing/gaya";
import { tautanWhatsApp } from "@/lib/kontak";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Kepala, Status } from "./Bagian";

// Pemilik akun, ditambah pemesan yang dibuatkan admin dan belum punya akun
function gabung(akun, pesanan, tim) {
  const orang = akun.map((a) => ({
    kunci: a.id,
    nama: a.display_name || a.email.split("@")[0],
    email: a.email,
    foto: a.foto,
    whatsapp: a.whatsapp,
    sejak: hariJakarta(a.created_at),
    akun: true,
    pesanan: [],
  }));
  for (const p of pesanan) {
    const kontak = p.email.toLowerCase() || p.whatsapp || p.id;
    let o = orang.find(
      (x) =>
        x.kunci === p.pengguna_id ||
        x.kunci === kontak ||
        (p.email && x.email.toLowerCase() === p.email.toLowerCase()),
    );
    if (!o) {
      o = {
        kunci: kontak,
        nama: p.nama,
        email: p.email,
        sejak: p.masuk,
        // Admin yang memesan pakai emailnya sendiri
        admin: tim.some(
          (t) => p.email && t.email?.toLowerCase() === p.email.toLowerCase(),
        ),
        pesanan: [],
      };
      orang.push(o);
    }
    o.whatsapp ||= p.whatsapp;
    o.pesanan.push(p);
  }
  return orang;
}

// Warna huruf depan nama, tetap sama untuk orang yang sama
const WARNA = [
  "bg-ceri-lembut text-ceri-gelap",
  "bg-biru-lembut text-biru-gelap",
  "bg-hijau-lembut text-hijau-gelap",
  "bg-kuning-lembut text-kuning-gelap",
];
const warna = (teks) =>
  WARNA[[...teks].reduce((n, h) => n + h.codePointAt(0), 0) % WARNA.length];

const TOMBOL = `inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 font-bold lg:px-4 whitespace-nowrap transition-[scale,background-color] active:scale-[0.98] lg:min-h-11 lg:flex-none ${FOKUS}`;

function Foto({ o }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-13 shrink-0 place-items-center rounded-full bg-cover bg-center text-xl font-bold uppercase ${warna(o.kunci)}`}
      style={o.foto && { backgroundImage: `url("${o.foto}")` }}
    >
      {!o.foto && (o.nama || o.email || "?")[0]}
    </span>
  );
}

function Tanda({ o }) {
  const [nama, kelas] = o.akun
    ? ["Punya akun", "bg-hijau-muda text-hijau-tua"]
    : o.admin
      ? ["Admin Reka", "bg-ceri-muda text-ceri"]
      : ["Belum punya akun", "bg-kuning-muda text-kuning-tua"];
  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${kelas}`}
    >
      {nama}
    </span>
  );
}

export default function Pelanggan({ akun, pesanan, tim = [] }) {
  const orang = gabung(akun, pesanan, tim);
  return (
    <>
      <Kepala judul={`${orang.length} pelanggan`}>
        Semua yang punya akun, dan pemesan yang undangannya dibuatkan admin.
      </Kepala>
      <ul className="grid items-start gap-3 md:grid-cols-2 lg:gap-4 xl:grid-cols-3">
        {orang.map((o) => {
          const wa = tautanWhatsApp(
            o.whatsapp,
            `Halo ${o.nama}, saya admin Reka.`,
          );
          return (
            <li
              key={o.kunci}
              className="flex min-w-0 flex-col rounded-2xl bg-white p-4 lg:p-5 lg:ring-1 lg:ring-garis"
            >
              <div className="flex items-center gap-3.5">
                <Foto o={o} />
                <div className="min-w-0 flex-1">
                  <p className="text-lg leading-snug font-bold wrap-anywhere">
                    {o.nama}
                  </p>
                  <p className="text-[15px] leading-snug wrap-anywhere text-redup">
                    {o.email || "Tanpa email"}
                  </p>
                  {o.whatsapp && (
                    <p className="text-[15px] leading-snug text-redup">
                      +{o.whatsapp}
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[15px] text-redup">
                <Tanda o={o} />
                Sejak {uraiTanggal(o.sejak).pendek}
              </p>
              <div className="mt-3.5 flex flex-col gap-2">
                {!o.pesanan.length && (
                  <p className="rounded-xl bg-kabut px-4 py-3 text-[15px] text-redup">
                    Belum memesan
                  </p>
                )}
                {o.pesanan.map((p) => (
                  <Link
                    key={p.id}
                    href={`/admin/pesanan/${p.nomor}`}
                    className={`flex min-h-13 items-center gap-2.5 rounded-xl bg-kabut py-2 pr-3 pl-4 active:bg-garis/60 ${FOKUS}`}
                  >
                    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="min-w-0 flex-[1_1_8rem] leading-snug font-bold wrap-anywhere">
                        {p.pasangan}
                      </span>
                      <Status id={p.status} />
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      size={18}
                      className="shrink-0 text-redup"
                    />
                  </Link>
                ))}
              </div>
              {(wa || o.akun) && (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {wa && (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp ${o.nama}`}
                      className={`${TOMBOL} bg-hijau text-white hover:bg-hijau-tua`}
                    >
                      <IkonWa className="size-5 shrink-0" />
                      WhatsApp
                    </a>
                  )}
                  {o.akun && (
                    <Link
                      href={`/admin/chat/${o.kunci}`}
                      aria-label={`Chat Reka dengan ${o.nama}`}
                      className={`${TOMBOL} bg-ceri-muda text-ceri hover:bg-ceri-lembut`}
                    >
                      <MessageCircle
                        aria-hidden="true"
                        size={20}
                        className="shrink-0"
                      />
                      Chat Reka
                    </Link>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
