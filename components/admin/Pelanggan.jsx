import Link from "next/link";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { tautanWhatsApp } from "@/lib/kontak";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Kepala } from "./Bagian";
import { DAFTAR } from "./gaya";

// Pemilik akun, ditambah pemesan yang dibuatkan admin dan belum punya akun
function gabung(akun, pesanan) {
  const orang = akun.map((a) => ({
    kunci: a.id,
    nama: a.display_name || a.email.split("@")[0],
    email: a.email,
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
        pesanan: [],
      };
      orang.push(o);
    }
    o.whatsapp ||= p.whatsapp;
    o.pesanan.push(p);
  }
  return orang;
}

export default function Pelanggan({ akun, pesanan }) {
  const orang = gabung(akun, pesanan);
  return (
    <>
      <Kepala judul={`${orang.length} pelanggan`}>
        Semua yang punya akun, dan pemesan yang undangannya dibuatkan admin.
      </Kepala>
      <ul className={DAFTAR}>
        {orang.map((o) => {
          const wa = tautanWhatsApp(
            o.whatsapp,
            `Halo ${o.nama}, saya admin Reka.`,
          );
          return (
            <li
              key={o.kunci}
              className="grid gap-x-6 gap-y-1 border-b border-garis py-4 md:grid-cols-[1.3fr_1fr_1fr] md:px-3"
            >
              <div className="min-w-0">
                <p className="font-bold">{o.nama}</p>
                <p className="text-sm break-all text-redup">
                  {o.email || "Tanpa email"}
                </p>
              </div>
              <div className="text-sm text-redup">
                <p>
                  {o.akun ? "Punya akun" : "Belum punya akun"}, sejak{" "}
                  {uraiTanggal(o.sejak).pendek}
                </p>
                {o.whatsapp && <p>+{o.whatsapp}</p>}
                {o.akun && (
                  <Link
                    href={`/admin/chat/${o.kunci}`}
                    className={`mr-2 ${TAUTAN} text-tinta ${FOKUS}`}
                  >
                    Chat di Reka
                  </Link>
                )}
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${TAUTAN} text-tinta ${FOKUS}`}
                  >
                    Chat WhatsApp
                  </a>
                )}
              </div>
              <div>
                {o.pesanan.length === 0 && (
                  <p className="text-sm text-redup">Belum memesan</p>
                )}
                {o.pesanan.map((p) => (
                  <Link
                    key={p.id}
                    href={`/admin/pesanan/${p.nomor}`}
                    className={`mr-4 ${TAUTAN} ${FOKUS}`}
                  >
                    {p.pasangan}
                  </Link>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
