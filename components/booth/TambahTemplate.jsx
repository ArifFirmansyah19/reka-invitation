"use client";

import { Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import SegarkanSendiri from "@/components/pengguna/SegarkanSendiri";
import { rupiah } from "@/lib/paket";
import KisiTemplate, { BarPilihan } from "./KisiTemplate";
import { tambahTemplate } from "./aksi";

const MAKS = 10;
export const bisaTambah = (d) => !d.batal && d.jatah < MAKS;

const Harga = ({ banyak, satuan }) => (
  <>
    <span className="block text-sm font-normal text-redup">
      {banyak} x {rupiah(satuan)}
    </span>
    <span className="block text-xl font-extrabold tracking-[-0.03em]">
      {rupiah(banyak * satuan)}
    </span>
  </>
);

// Setelah RekaBooth lunas: pilih template tambahan, lalu bayar tambahannya
// saja. Yang sudah dipunyai tidak ditampilkan lagi.
export function PilihTambahan({ d, bingkai, pasangan, onBatal }) {
  const punya = d.booth.pilihan;
  const sisa = MAKS - d.jatah;
  const tersedia = bingkai.filter((b) => !punya.includes(b.id));
  const [pilih, setPilih] = useState(() =>
    (d.tambah?.pilihan ?? []).filter((id) => tersedia.some((b) => b.id === id)),
  );
  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-[-0.02em]">
          Tambah template
        </h2>
        <button type="button" onClick={onBatal} className={gayaTombol("teks")}>
          Tidak jadi
        </button>
      </div>
      <p className="mt-1 mb-4 max-w-[60ch] text-redup">
        Kamu hanya membayar tambahannya. {punya.length} template yang sekarang
        tetap jalan. Bisa tambah {sisa} lagi.
      </p>
      <KisiTemplate
        bingkai={tersedia}
        pilih={pilih}
        penuh={pilih.length >= sisa}
        pasangan={pasangan}
        onTekan={(id) =>
          setPilih((lama) =>
            lama.includes(id)
              ? lama.filter((x) => x !== id)
              : lama.length < sisa
                ? [...lama, id]
                : lama,
          )
        }
      />
      <BarPilihan
        ringkas={
          pilih.length ? (
            <Harga banyak={pilih.length} satuan={d.satuan} />
          ) : (
            "Pilih templatenya"
          )
        }
      >
        {pilih.length > 0 && (
          <TombolAksi
            aksi={tambahTemplate}
            data={{ id: d.id, pilihan: pilih.join(",") }}
            gaya="utama"
          >
            Lanjut bayar
          </TombolAksi>
        )}
      </BarPilihan>
    </section>
  );
}

// Tambahan yang belum masuk: belum dibayar, sedang dicek, atau buktinya ditolak
export function TambahanMenunggu({ d, bingkai, dasar, admin, onUbah }) {
  const { pilihan, harga, bukti } = d.tambah;
  const nama = pilihan
    .map((id) => bingkai.find((b) => b.id === id)?.nama)
    .filter(Boolean)
    .join(", ");
  const dicek = bukti === "menunggu";
  return (
    <div className="mt-4 rounded-xl bg-kuning-muda p-4 text-kuning-tua">
      {dicek && !admin && <SegarkanSendiri />}
      <p className="font-bold text-tinta">
        Tambahan: {nama}, {rupiah(harga)}
      </p>
      {admin ? (
        <p className="mt-1">
          {dicek
            ? "Buktinya sudah masuk. Cek dan terima di menu Pembayaran."
            : "Belum dibayar pelanggan."}
        </p>
      ) : dicek ? (
        <p role="status" className="mt-1 flex items-start gap-2">
          <Clock aria-hidden="true" size={19} className="mt-0.5 shrink-0" />
          <span>
            Pembayaranmu sedang dicek, biasanya 3 sampai 5 menit. Setelah
            diterima, templatenya masuk sendiri ke undanganmu.
          </span>
        </p>
      ) : (
        <>
          <p className="mt-1">
            {bukti === "ditolak"
              ? "Bukti bayarnya ditolak. Lihat alasannya, lalu kirim lagi."
              : "Belum dibayar, jadi belum tampil untuk tamu."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <Link
              href={`${dasar}/template/bayar`}
              className={gayaTombol("utama")}
            >
              Bayar
            </Link>
            <button
              type="button"
              onClick={onUbah}
              className={gayaTombol("teks")}
            >
              Ubah
            </button>
            <TombolAksi
              aksi={tambahTemplate}
              data={{ id: d.id, pilihan: "" }}
              gaya="teks"
            >
              Batalkan
            </TombolAksi>
          </div>
        </>
      )}
    </div>
  );
}
