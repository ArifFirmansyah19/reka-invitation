"use client";

import {
  Check,
  Copy,
  Download,
  ImageUp,
  QrCode,
  ScanLine,
  Zap,
} from "lucide-react";
import { useState } from "react";
import IkonWa from "@/components/IkonWa";
import { FormAksi } from "@/components/admin/Formulir";
import { KOLOM, TOMBOL_WA, gayaTombol } from "@/components/admin/gaya";
import { unggahFoto } from "@/components/admin/unggah";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { mintaIzin } from "./KabariSaya";
import { kirimBukti } from "./aksi";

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

const CARA = [
  {
    id: "manual",
    nama: "Transfer atau QRIS",
    ket: "Kirim bukti, admin yang mengecek",
    Ikon: ScanLine,
  },
  {
    // Dinyalakan setelah payment gateway tersambung
    id: "otomatis",
    nama: "Bayar otomatis",
    ket: "QRIS, virtual account, dompet digital",
    Ikon: Zap,
    segera: true,
  },
];

const PilihCara = () => (
  <ul className="grid gap-2.5 lg:grid-cols-2">
    {CARA.map(({ id, nama, ket, Ikon, segera }) => (
      <li key={id}>
        <button
          type="button"
          disabled={segera}
          aria-pressed={!segera}
          className={`flex h-full w-full items-center gap-3.5 rounded-2xl border-2 p-4 text-left lg:rounded-lg ${FOKUS} ${segera ? "border-transparent bg-white/60 lg:border-garis" : "border-ceri bg-white"}`}
        >
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-xl ${segera ? "bg-kabut text-redup" : "bg-ceri-muda text-ceri"}`}
          >
            <Ikon aria-hidden="true" size={22} />
          </span>
          <span className="min-w-0 flex-1 leading-snug">
            <span className="block font-bold">{nama}</span>
            <span className="text-sm text-redup">{ket}</span>
          </span>
          {segera ? (
            <span className="shrink-0 rounded-full bg-kuning-muda px-2.5 py-1 text-xs font-bold text-kuning-tua">
              Segera
            </span>
          ) : (
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ceri text-white">
              <Check aria-hidden="true" size={14} strokeWidth={3.5} />
            </span>
          )}
        </button>
      </li>
    ))}
  </ul>
);

const Judul = ({ n, children }) => (
  <h2 className="flex items-center gap-2.5 text-lg font-bold tracking-[-0.02em]">
    {n && (
      <span className="grid size-7 place-items-center rounded-full bg-tinta text-sm text-white">
        {n}
      </span>
    )}
    {children}
  </h2>
);

// Tombol kecil bergambar logo. Yang ditekan rinciannya muncul di bawahnya.
const PilihTujuan = ({ rekening, dipilih, onPilih }) => (
  <div
    role="group"
    aria-label="Bayar ke mana"
    className="mt-4 grid grid-cols-3 gap-2"
  >
    {rekening.map((r) => (
      <button
        key={r.id}
        type="button"
        aria-pressed={r.id === dipilih}
        onClick={() => onPilih(r.id)}
        className={`grid min-h-15 min-w-0 cursor-pointer place-items-center rounded-xl border-2 px-2 py-1.5 text-center text-sm leading-tight font-bold transition-colors ${FOKUS} ${r.id === dipilih ? "border-ceri bg-ceri-muda/50" : "border-garis hover:border-tepi"}`}
      >
        {r.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={r.logo}
            alt={r.nama}
            className="h-7 w-full max-w-20 object-contain mix-blend-multiply"
          />
        ) : (
          <span className="flex min-w-0 items-center gap-x-1.5 gap-y-0.5 max-sm:flex-col">
            {r.jenis === "qris" && (
              <QrCode aria-hidden="true" size={18} className="shrink-0" />
            )}
            <span className="line-clamp-2 wrap-anywhere">{r.nama}</span>
          </span>
        )}
      </button>
    ))}
  </div>
);

const Baris = ({ label, nilai, salin }) => (
  <div className="flex items-center justify-between gap-3 border-t border-garis py-3">
    <div className="min-w-0">
      <p className="text-sm text-redup">{label}</p>
      <p className="text-xl font-bold tracking-[-0.01em] tabular-nums wrap-anywhere">
        {nilai}
      </p>
    </div>
    <Salin nilai={salin} label={label.toLowerCase()} />
  </div>
);

const Rincian = ({ r, jumlah, alamatFoto }) => (
  <div className="mt-4">
    {r.jenis === "qris" ? (
      <div className="pb-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={alamatFoto + r.gambar}
          alt={`Kode ${r.nama} untuk dipindai`}
          className="mx-auto w-full max-w-64 rounded-xl border border-garis"
        />
        {r.atas_nama && <p className="mt-2 font-semibold">{r.atas_nama}</p>}
        <p className="mx-auto mt-1 max-w-[34ch] text-sm text-pretty text-redup">
          Bayar dari HP ini? Simpan gambarnya, lalu buka dari galeri di aplikasi
          bank atau dompetmu.
        </p>
        <a
          href={`${alamatFoto}${r.gambar}?download=qris-reka.jpg`}
          className={`mt-3 ${gayaTombol("garis")}`}
        >
          <Download aria-hidden="true" size={18} />
          Simpan QRIS
        </a>
      </div>
    ) : (
      <>
        <p className="pb-3">
          {r.nama}, atas nama <strong>{r.atas_nama}</strong>
        </p>
        <Baris
          label="Nomor rekening"
          nilai={r.nomor}
          salin={r.nomor.replace(/[\s-]/g, "")}
        />
      </>
    )}
    <Baris label="Jumlah" nilai={rupiah(jumlah)} salin={String(jumlah)} />
  </div>
);

// children: pilihan tujuan, kalau bagian "Bayar ke sini" tidak ditampilkan
function KirimBukti({ u, jumlah, tujuan, untuk, nomor, children }) {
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
      siapkan={mintaIzin}
      tombol="Kirim ke admin"
      terkunci={proses || !foto}
      className={KARTU}
    >
      <Judul n={nomor}>
        {nomor ? "Kirim bukti bayar" : "Kirim bukti yang baru"}
      </Judul>
      {children}
      <input type="hidden" name="id" value={u.id} />
      <input type="hidden" name="untuk" value={untuk} />
      <input type="hidden" name="jumlah" value={jumlah} />
      <input type="hidden" name="tujuan" value={tujuan} />
      <input type="hidden" name="bukti" value={foto?.berkas ?? ""} />
      <label
        className={`mt-4 grid cursor-pointer place-items-center gap-2 rounded-xl border-2 border-dashed border-tepi p-5 text-center font-semibold outline-offset-3 focus-within:outline-3 focus-within:outline-ceri ${foto ? "" : "min-h-36"}`}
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
      <input
        name="catatan"
        maxLength={300}
        aria-label="Catatan untuk admin, boleh kosong"
        placeholder="Catatan, boleh kosong"
        className={`mt-3 ${KOLOM}`}
      />
    </FormAksi>
  );
}

// Tujuan bayar seperti yang tercatat di buktinya
const tulis = (r) => (r.jenis === "qris" ? r.nama : `${r.nama} ${r.nomor}`);

// hanyaBukti: uangnya sudah dikirim, jadi cukup mengganti buktinya
export default function CaraBayar({
  u,
  jumlah,
  rekening,
  alamatFoto,
  untuk,
  kontak,
  hanyaBukti = false,
  tujuanLama,
}) {
  const [id, setId] = useState(
    () => (rekening.find((r) => tulis(r) === tujuanLama) ?? rekening[0])?.id,
  );
  const r = rekening.find((x) => x.id === id) ?? rekening[0];
  if (hanyaBukti && r)
    return (
      <section className="mt-4 max-w-xl">
        <KirimBukti u={u} jumlah={jumlah} untuk={untuk} tujuan={tulis(r)}>
          {rekening.length > 1 && (
            <>
              <p className="mt-3 text-redup">Kamu bayar ke mana?</p>
              <PilihTujuan rekening={rekening} dipilih={r.id} onPilih={setId} />
            </>
          )}
        </KirimBukti>
      </section>
    );
  return (
    <section className="mt-6 lg:mt-8">
      <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
        Pilih cara bayar
      </h2>
      <PilihCara />
      {r ? (
        <div className="mt-4 grid items-start gap-4 lg:mt-6 lg:grid-cols-2 lg:gap-8">
          <div className={KARTU}>
            <Judul n="1">Bayar ke sini</Judul>
            {rekening.length > 1 && (
              <PilihTujuan rekening={rekening} dipilih={r.id} onPilih={setId} />
            )}
            <Rincian r={r} jumlah={jumlah} alamatFoto={alamatFoto} />
          </div>
          <KirimBukti
            u={u}
            jumlah={jumlah}
            untuk={untuk}
            tujuan={tulis(r)}
            nomor="2"
          />
        </div>
      ) : (
        <div className={`mt-4 ${KARTU}`}>
          <p>
            <strong className="block">
              Nomor rekening dan QRIS sedang disiapkan.
            </strong>
            Pesananmu aman tersimpan. Coba lagi sebentar lagi, atau tanya admin.
          </p>
          {kontak.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {kontak.map((k) => (
                <a
                  key={k.href}
                  href={k.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={TOMBOL_WA}
                >
                  <IkonWa className="size-5.5 shrink-0" />
                  WhatsApp {k.nama}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
