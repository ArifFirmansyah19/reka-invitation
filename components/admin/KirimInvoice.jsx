import { Mail } from "lucide-react";
import IkonWa from "@/components/IkonWa";
import { tautanWhatsApp } from "@/lib/kontak";
import { suratInvoice, tambahanInvoice, tulisInvoice } from "@/lib/tagihan";
import { TombolAksi } from "./Formulir";
import { invoiceTerkirim } from "./aksi";
import { TOMBOL_WA, gayaTombol } from "./gaya";

// Pesanan lunas yang pemesannya minta invoice. Pesannya sudah tertulis, admin
// tinggal menekan kirim.
export default function KirimInvoice({ daftar, situs }) {
  if (!daftar.length) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold tracking-[-0.02em]">
        {daftar.length} invoice perlu dikirim
      </h2>
      <ul className="grid gap-3 xl:grid-cols-2">
        {daftar.map((p) => {
          const isi = tulisInvoice({
            pasangan: p.pasangan,
            nomor: p.nomor,
            lunas: true,
            alamat: `${situs}/invoice/${p.nomor}`,
            baris: [
              { nama: `Undangan ${p.paket_nama}`, harga: p.harga },
              ...tambahanInvoice(p),
            ],
          });
          const wa =
            p.invoice_ke.includes("wa") && tautanWhatsApp(p.whatsapp, isi);
          // Email dikirim otomatis. Tombolnya hanya cadangan kalau gagal.
          const email =
            !wa &&
            p.invoice_ke.includes("email") &&
            p.email &&
            suratInvoice(p.email, p.nomor, isi);
          return (
            <li
              key={p.id}
              className="rounded-2xl bg-white p-4 lg:rounded lg:border lg:border-garis"
            >
              <p className="text-lg font-bold">{p.pasangan}</p>
              <p className="text-redup">Pesanan no. {p.nomor}</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={TOMBOL_WA}
                  >
                    <IkonWa className="size-5.5 shrink-0" />
                    WhatsApp
                  </a>
                )}
                {email && (
                  <a href={email} className={gayaTombol("garis")}>
                    <Mail aria-hidden="true" size={19} />
                    Email
                  </a>
                )}
                <TombolAksi
                  aksi={invoiceTerkirim}
                  data={{ id: p.id }}
                  gaya="teks"
                >
                  Tandai sudah dikirim
                </TombolAksi>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
