"use client";

import { ArrowLeft, Check, Copy, ImageUp, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Status } from "@/components/admin/Bagian";
import { FormAksi, Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { unggahFoto } from "@/components/admin/unggah";
import { Berhasil } from "@/components/coba/SimpanDraf";
import { FOKUS, TAUTAN, TAUTAN_TEKS } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { barisTagihan, totalTagihan, tulisInvoice } from "@/lib/tagihan";
import { TAMBAHAN } from "@/lib/tambahan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import SegarkanSendiri from "./SegarkanSendiri";
import Tahap from "./Tahap";
import { kirimBukti } from "./aksi";
import { jejak, kurangIsi } from "./langkah";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const KARTU = "rounded-2xl bg-white p-5 lg:rounded lg:border lg:border-garis";

function Salin({ nilai, label }) {
  const [disalin, setDisalin] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(nilai);
          setDisalin(true);
          setTimeout(() => setDisalin(false), 2000);
        } catch {
          window.prompt("Salin dari sini:", nilai);
        }
      }}
      aria-label={`Salin ${label}`}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-kabut px-4 text-sm font-bold ${FOKUS}`}
    >
      {disalin ? (
        <Check aria-hidden="true" size={16} />
      ) : (
        <Copy aria-hidden="true" size={16} />
      )}
      <span aria-live="polite">{disalin ? "Disalin" : "Salin"}</span>
    </button>
  );
}

const Tujuan = ({ r, alamatFoto }) => (
  <li className={KARTU}>
    {r.jenis === "qris" ? (
      <>
        <p className="font-bold">{r.nama}</p>
        {r.atas_nama && <p className="text-redup">{r.atas_nama}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={alamatFoto + r.gambar}
          alt={`Kode ${r.nama} untuk dipindai`}
          className="mx-auto mt-3 w-full max-w-72 rounded"
        />
        <a
          href={`${alamatFoto}${r.gambar}?download=qris-reka.jpg`}
          className={`mx-auto mt-2 flex! w-fit ${TAUTAN} ${FOKUS}`}
        >
          Simpan gambar QRIS
        </a>
      </>
    ) : (
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          {r.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={r.logo}
              alt={r.nama}
              className="mb-1.5 h-8 w-24 object-contain object-left"
            />
          ) : (
            <p className="text-redup">{r.nama}</p>
          )}
          <p className="text-2xl font-bold tracking-[-0.01em] tabular-nums wrap-anywhere">
            {r.nomor}
          </p>
          <p>atas nama {r.atas_nama}</p>
        </div>
        <Salin
          nilai={r.nomor.replace(/[\s-]/g, "")}
          label={`nomor rekening ${r.nama}`}
        />
      </div>
    )}
  </li>
);

function KirimBukti({ u, jumlah, rekening, untuk }) {
  const [foto, setFoto] = useState(null);
  const [proses, setProses] = useState(false);
  const [kabar, setKabar] = useState("");
  const pilih = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setProses(true);
    setKabar("");
    try {
      setFoto(await unggahFoto("bukti", file));
    } catch (galat) {
      setKabar(galat.message);
    }
    setProses(false);
  };
  return (
    <FormAksi
      aksi={kirimBukti}
      tombol="Kirim bukti ke admin"
      terkunci={proses || !foto}
      className={KARTU}
    >
      <h2 className={JUDUL}>Kirim bukti bayar</h2>
      <input type="hidden" name="id" value={u.id} />
      <input type="hidden" name="untuk" value={untuk} />
      <input type="hidden" name="jumlah" value={jumlah} />
      <input type="hidden" name="bukti" value={foto?.berkas ?? ""} />
      <label
        className={`mt-4 grid cursor-pointer place-items-center gap-2 rounded-xl border-2 border-dashed border-tepi p-5 text-center font-semibold outline-offset-3 focus-within:outline-3 focus-within:outline-ceri ${foto ? "" : "min-h-40"}`}
      >
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={foto.tampil}
            alt="Bukti bayar yang dipilih"
            className="max-h-72 rounded"
          />
        ) : (
          <ImageUp aria-hidden="true" size={30} className="text-redup" />
        )}
        {proses
          ? "Mengunggah"
          : foto
            ? "Ganti foto"
            : "Pilih tangkapan layar atau foto struk"}
        <input
          type="file"
          accept="image/*"
          disabled={proses}
          onChange={pilih}
          className="sr-only"
        />
      </label>
      <p role="alert" className="mt-2 font-semibold text-ceri empty:hidden">
        {kabar}
      </p>
      <div className="mt-4 grid gap-4">
        <Kolom label="Bayar ke mana">
          <select name="tujuan" className={KOLOM}>
            {rekening.map((r) => (
              <option key={r.id}>
                {r.jenis === "qris" ? r.nama : `${r.nama} ${r.nomor}`}
              </option>
            ))}
          </select>
        </Kolom>
        <Kolom
          label="Catatan"
          ket="Boleh dikosongkan. Misalnya nama pengirimnya beda."
        >
          <input name="catatan" maxLength={300} className={KOLOM} />
        </Kolom>
      </div>
    </FormAksi>
  );
}

// Sesudah bukti dikirim: tanda berhasil, invoice, dan yang bisa dikerjakan
// sambil menunggu
function Selesai({ u, baris, invoice, lunas, kontak }) {
  const { nomor } = u.pesanan;
  const isi = tulisInvoice({
    pasangan: u.pasangan,
    nomor,
    baris,
    lunas,
    alamat: invoice.alamat,
  });
  const kurang = kurangIsi(u).map(([nama]) => nama);
  const perluDrive = lunas && baris.find((b) => b.id !== "undangan");
  return (
    <section className={`${KARTU} text-center`}>
      <Berhasil />
      <h1 className="mt-2 text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance">
        {lunas ? "Pembayaranmu diterima" : "Pesananmu sudah masuk"}
      </h1>
      <p className="mx-auto mt-2 max-w-[42ch] text-pretty text-redup">
        {lunas
          ? `Pesanan no. ${nomor} sudah lunas. Terima kasih!`
          : `Pesanan no. ${nomor}. Admin mengecek pembayaranmu, biasanya di hari yang sama.`}
      </p>
      <div className="mx-auto mt-5 grid max-w-sm gap-2.5">
        {perluDrive ? (
          <Link
            href={`/user/undangan/${u.id}/${perluDrive.id}`}
            className={gayaTombol("utama")}
          >
            Atur {perluDrive.nama}
          </Link>
        ) : (
          <Link href={`/user/undangan/${u.id}`} className={gayaTombol("utama")}>
            {kurang.length && u.pesanan.cara !== "admin"
              ? "Lengkapi isi undangan"
              : "Buka undangan saya"}
          </Link>
        )}
        {invoice.ke.includes("wa") && invoice.whatsapp && (
          <a
            href={tautanWhatsApp(invoice.whatsapp, isi)}
            target="_blank"
            rel="noopener noreferrer"
            className={gayaTombol("garis")}
          >
            <MessageCircle aria-hidden="true" size={19} />
            Kirim invoice ke WhatsApp saya
          </a>
        )}
        <Link
          {...(lunas
            ? { href: "/user/invoice" }
            : { href: `/invoice/${nomor}`, target: "_blank" })}
          className={gayaTombol("garis")}
        >
          Lihat invoice
        </Link>
      </div>
      {invoice.email && (
        <p className="mx-auto mt-4 max-w-[42ch] text-pretty text-redup">
          {lunas
            ? "Invoicenya tersimpan di menu Invoice dan kami kirim ke "
            : "Setelah pembayaranmu diterima, invoicenya otomatis tersimpan di menu Invoice dan dikirim ke "}
          <strong className="wrap-anywhere text-tinta">{invoice.email}</strong>.
        </p>
      )}
      {!lunas && kontak.length > 0 && (
        <p className="mt-5 text-redup">
          Mau lebih cepat?{" "}
          {kontak.map((k, i) => (
            <span key={k.href}>
              {i > 0 && ", "}
              <a
                href={k.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${TAUTAN_TEKS} ${FOKUS}`}
              >
                Kabari {k.nama}
              </a>
            </span>
          ))}
        </p>
      )}
    </section>
  );
}

// untuk: "undangan" atau salah satu kunci TAMBAHAN. Tagihan tambahan tidak punya invoice
// sendiri. tagihan dan invoice hanya ada untuk undangan.
export default function Bayar({
  u,
  tagihan,
  invoice,
  rekening,
  foto,
  alamatFoto,
  kontak,
  untuk = "undangan",
}) {
  const tambahan = TAMBAHAN[untuk]?.nama;
  const { pesanan, pembayaran } = u;
  const baris = barisTagihan(tagihan, pesanan.paket_nama);
  const jumlah = tambahan ? pesanan.harga : totalTagihan(tagihan);
  const hemat = (pesanan.harga_normal ?? pesanan.harga) - pesanan.harga;
  const lunas = Boolean(pesanan.lunas_pada);
  const terakhir = pembayaran[0];
  const dicek = !lunas && terakhir?.status === "menunggu";
  const bisaBayar = !lunas && !dicek && pesanan.status !== "batal";
  const selesai = !tambahan && (lunas || dicek);
  return (
    <>
      <Link
        href={`/user/undangan/${u.id}${tambahan ? `/${untuk}` : ""}`}
        className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}
      >
        <ArrowLeft aria-hidden="true" size={18} />
        {tambahan ? `Kembali ke ${tambahan}` : "Kembali ke undangan"}
      </Link>
      {!tambahan && pesanan.status !== "batal" && (
        <Tahap
          {...jejak(
            u,
            !lunas ? "Bayar" : pesanan.cara === "admin" ? "Disusun" : "Tayang",
          )}
          className="-mx-2 mb-5 max-w-2xl lg:mx-0 lg:mb-8"
        />
      )}
      {selesai && (
        <div className="mb-4">
          <Selesai
            u={u}
            baris={baris}
            invoice={invoice}
            lunas={lunas}
            kontak={kontak}
          />
        </div>
      )}
      <section className="rounded-3xl bg-ceri-tua p-5 text-white lg:rounded-lg lg:p-7">
        <h1 className="text-white/85">
          {tambahan
            ? `${tambahan} untuk undangan ${u.pasangan}`
            : `Total pesanan ${u.pasangan}`}
        </h1>
        <p className="mt-1 text-4xl font-extrabold tracking-[-0.035em]">
          <HargaCoret
            normal={jumlah + hemat}
            harga={jumlah}
            redup="text-white/80"
            susun
          />
        </p>
        {pesanan.promo_nama && (
          <p className="mt-1">Promo {pesanan.promo_nama}</p>
        )}
        {baris.length > 1 && (
          <ul className="mt-3 max-w-sm border-t border-white/25 pt-2.5">
            {baris.map((b) => (
              <li key={b.id} className="flex justify-between gap-4 py-0.5">
                <span>{b.nama}</span>
                <span className="tabular-nums">{rupiah(b.harga)}</span>
              </li>
            ))}
          </ul>
        )}
        {pesanan.ket && <p className="mt-1">{pesanan.ket}</p>}
        <p className={`mt-2 text-lg font-semibold ${selesai ? "hidden" : ""}`}>
          {lunas
            ? "Sudah lunas. Terima kasih!"
            : dicek
              ? "Buktimu sudah sampai. Admin sedang mengeceknya."
              : pesanan.status === "batal"
                ? "Pesanan ini dibatalkan."
                : "Bayar sesuai jumlah ini, lalu kirim buktinya di bawah."}
        </p>
      </section>

      {terakhir?.status === "ditolak" && !lunas && (
        <p
          role="status"
          className="mt-4 rounded-2xl bg-kuning-muda px-5 py-4 text-kuning-tua lg:rounded"
        >
          <strong>Bukti sebelumnya ditolak.</strong> {terakhir.alasan}
        </p>
      )}

      {bisaBayar && !tambahan && (
        <Link
          href={`/user/undangan/${u.id}/bayar?langkah=pesanan`}
          className={`mt-3 ${TAUTAN} ${FOKUS}`}
        >
          Ubah pesanan
        </Link>
      )}
      {bisaBayar && rekening.length === 0 && (
        <p className={`mt-4 ${KARTU}`}>
          Rekening pembayaran sedang disiapkan. Coba lagi nanti, atau tanyakan
          ke admin.
        </p>
      )}
      <div className="mt-4 grid items-start gap-4 lg:mt-8 lg:grid-cols-2 lg:gap-10">
        {bisaBayar && rekening.length > 0 && (
          <>
            <section>
              <h2 className={`mb-3 ${JUDUL}`}>Bayar ke salah satu</h2>
              <ul className="grid gap-3">
                {rekening.map((r) => (
                  <Tujuan key={r.id} r={r} alamatFoto={alamatFoto} />
                ))}
              </ul>
            </section>
            <KirimBukti
              u={u}
              jumlah={jumlah}
              rekening={rekening}
              untuk={untuk}
            />
          </>
        )}
        {dicek && tambahan && (
          <section className={KARTU}>
            <h2 className={JUDUL}>Mau lebih cepat?</h2>
            <SegarkanSendiri />
            <p className="mt-1 mb-4 text-redup">
              Biasanya dicek 3 sampai 5 menit, malam hari bisa lebih lama.
              Halaman ini berubah sendiri begitu diterima.
            </p>
            <div className="flex flex-wrap gap-3">
              {kontak.map((k) => (
                <a
                  key={k.href}
                  href={k.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={gayaTombol("garis")}
                >
                  WhatsApp {k.nama}
                </a>
              ))}
            </div>
          </section>
        )}
        {pembayaran.length > 0 && (
          <section className={KARTU}>
            <h2 className={JUDUL}>Bukti yang pernah dikirim</h2>
            <ul>
              {pembayaran.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center gap-4 border-b border-garis py-3 last:border-0"
                >
                  {foto[b.bukti] && (
                    <a
                      href={foto[b.bukti]}
                      target="_blank"
                      rel="noreferrer"
                      className={`shrink-0 rounded ${FOKUS}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={foto[b.bukti]}
                        alt="Buka foto bukti"
                        className="size-14 rounded object-cover"
                      />
                    </a>
                  )}
                  <span className="min-w-0">
                    <span className="block font-semibold wrap-anywhere">
                      {b.tujuan}
                    </span>
                    <span className="block text-sm text-redup">
                      {uraiTanggal(hariJakarta(b.dibuat_pada)).pendek},{" "}
                      {rupiah(b.jumlah)}
                    </span>
                  </span>
                  <span className="ml-auto shrink-0">
                    <Status id={b.status === "menunggu" ? "dicek" : b.status} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
