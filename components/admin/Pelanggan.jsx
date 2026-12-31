import { ChevronRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import IkonWa from "@/components/IkonWa";
import { FOKUS } from "@/components/landing/gaya";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { totalPesanan } from "@/lib/tagihan";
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

const TOMBOL = `inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl px-2 font-bold whitespace-nowrap transition-[scale,background-color] active:scale-[0.98] lg:min-h-11 ${FOKUS}`;
const KOTAK = "flex min-h-18 items-center rounded-xl px-4 py-2.5";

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

const Pesanan = ({ p }) => (
  <Link
    href={`/admin/pesanan/${p.nomor}`}
    className={`${KOTAK} gap-2.5 bg-kabut pr-3 transition-colors hover:bg-garis/60 active:bg-garis/60 ${FOKUS}`}
  >
    <span className="min-w-0 flex-1 leading-snug">
      <span className="block truncate font-bold">{p.pasangan}</span>
      <span className="mt-0.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="text-sm whitespace-nowrap text-redup">
          No. {p.nomor}, {rupiah(totalPesanan(p))}
        </span>
        <Status id={p.status} />
      </span>
    </span>
    <ChevronRight
      aria-hidden="true"
      size={18}
      className="shrink-0 text-redup"
    />
  </Link>
);

// Tombolnya selalu di dasar kartu dan dibagi dua, supaya sejajar dengan kartu
// di sebelahnya
function Hubungi({ o }) {
  const wa = tautanWhatsApp(o.whatsapp, `Halo ${o.nama}, saya admin Reka.`);
  if (!wa && !o.akun)
    return (
      <p className="flex min-h-12 items-center justify-center rounded-xl border-[1.5px] border-dashed border-garis px-3 text-center text-[15px] text-redup lg:min-h-11">
        {o.admin ? "Akun admin sendiri" : "Belum ada kontak"}
      </p>
    );
  return (
    <div className="grid grid-cols-2 gap-2">
      {wa ? (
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
      ) : (
        <span className="flex min-h-12 items-center justify-center rounded-xl bg-kabut px-2 text-center text-sm leading-tight text-redup lg:min-h-11">
          Belum ada nomor
        </span>
      )}
      {o.akun ? (
        <Link
          href={`/admin/chat/${o.kunci}`}
          aria-label={`Chat Reka dengan ${o.nama}`}
          className={`${TOMBOL} bg-ceri-muda text-ceri hover:bg-ceri-lembut`}
        >
          <MessageCircle aria-hidden="true" size={20} className="shrink-0" />
          Chat Reka
        </Link>
      ) : (
        <span className="flex min-h-12 items-center justify-center rounded-xl bg-kabut px-2 text-center text-sm leading-tight text-redup lg:min-h-11">
          Belum punya akun
        </span>
      )}
    </div>
  );
}

export default function Pelanggan({ akun, pesanan, tim = [] }) {
  const orang = gabung(akun, pesanan, tim);
  return (
    <>
      <Kepala judul={`${orang.length} pelanggan`}>
        Semua yang punya akun, dan pemesan yang undangannya dibuatkan admin.
      </Kepala>
      <ul className="grid gap-3 md:grid-cols-2 lg:gap-4 xl:grid-cols-3">
        {orang.map((o) => (
          <li
            key={o.kunci}
            className="flex min-w-0 flex-col rounded-2xl bg-white p-4 lg:p-5 lg:ring-1 lg:ring-garis"
          >
            <div className="flex items-center gap-3.5">
              <Foto o={o} />
              <div className="min-w-0 flex-1 leading-snug">
                <p className="truncate text-lg font-bold" title={o.nama}>
                  {o.nama}
                </p>
                <p
                  className="truncate text-[15px] text-redup"
                  title={o.email || undefined}
                >
                  {o.email || "Tanpa email"}
                </p>
                <p className="truncate text-[15px] text-redup">
                  {o.whatsapp ? `+${o.whatsapp}` : "Tanpa nomor WhatsApp"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-garis pt-3.5 text-sm text-redup">
              <Tanda o={o} />
              <span className="text-right">
                Sejak {uraiTanggal(o.sejak).pendek}
              </span>
            </div>
            <div className="mt-3.5 mb-4 flex flex-1 flex-col gap-2">
              {o.pesanan.length ? (
                o.pesanan.map((p) => <Pesanan key={p.id} p={p} />)
              ) : (
                <p
                  className={`${KOTAK} border-[1.5px] border-dashed border-garis text-redup`}
                >
                  Belum memesan
                </p>
              )}
            </div>
            <Hubungi o={o} />
          </li>
        ))}
      </ul>
    </>
  );
}
