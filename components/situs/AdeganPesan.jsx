"use client";

import {
  ArrowLeft,
  BellRing,
  Check,
  CheckCheck,
  Clock,
  Folder,
  Heart,
  Image as Gambar,
  MapPin,
  Mic,
  MousePointerClick,
  Music,
  PartyPopper,
  Phone,
  UsersRound,
  Video,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import MiniStrip from "@/components/booth/MiniStrip";
import Sampul from "@/components/landing/Sampul";
import { SITUS_CONTOH } from "@/lib/contoh";
import { rupiah } from "@/lib/paket";

// Peraga kecil untuk halaman Cara pesan. Semuanya berlangsung sekitar tiga
// detik, dan diputar ulang oleh CaraPesan selama langkahnya masih dibuka.
const HALUS = [0.2, 0.8, 0.2, 1];
const PASANGAN = { wanita: "Naya", pria: "Raka", tanggal: "2027-02-27" };

const Muncul = ({ saat = 0, className, children, x = 0, y = 14 }) => (
  <motion.div
    initial={{ opacity: 0, x, y }}
    animate={{ opacity: 1, x: 0, y: 0 }}
    transition={{ duration: 0.4, delay: saat, ease: HALUS }}
    className={className}
  >
    {children}
  </motion.div>
);

const Tombol = ({ saat, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0, scale: [1, 1, 0.94, 1] }}
    transition={{
      duration: 0.4,
      delay: saat,
      scale: { duration: 0.5, delay: saat + 0.8, times: [0, 0.3, 0.6, 1] },
    }}
    className="relative mt-auto rounded-xl bg-ceri py-3 text-center text-sm font-bold text-white"
  >
    {children}
    <motion.span
      className="absolute right-3 -bottom-3 text-tinta"
      initial={{ opacity: 0, x: 26, y: 22 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: [1, 1, 0.8, 1] }}
      transition={{
        duration: 0.5,
        delay: saat + 0.3,
        scale: { duration: 0.5, delay: saat + 0.8, times: [0, 0.3, 0.6, 1] },
      }}
    >
      <MousePointerClick size={30} className="fill-white" />
    </motion.span>
  </motion.div>
);

// Tulisan dalam kolom terbuka dari kiri, seperti sedang diketik
const Isian = ({ nama, nilai, saat }) => (
  <Muncul saat={saat - 0.2}>
    <p className="text-xs text-redup">{nama}</p>
    <div className="mt-0.5 rounded-lg border-[1.5px] border-garis px-2.5 py-2 text-sm font-bold">
      <motion.span
        className="block w-fit overflow-hidden whitespace-nowrap"
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={{ duration: 0.6, delay: saat, ease: "linear" }}
      >
        {nilai}
      </motion.span>
    </div>
  </Muncul>
);

const Centang = ({ saat }) => (
  <motion.span
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    transition={{ type: "spring", stiffness: 420, damping: 18, delay: saat }}
    className="grid size-6 shrink-0 place-items-center rounded-full bg-hijau text-white"
  >
    <Check size={14} strokeWidth={3.5} />
  </motion.span>
);

const Baris = ({ Ikon, nama, saat, beres = saat + 0.35 }) => (
  <Muncul
    saat={saat}
    className="flex items-center gap-2.5 rounded-xl bg-kabut px-3 py-2.5 text-sm font-bold"
  >
    <Ikon size={18} className="shrink-0 text-ceri" />
    <span className="flex-1">{nama}</span>
    <Centang saat={beres} />
  </Muncul>
);

const Judul = ({ children }) => (
  <p className="mb-3 text-center font-bold">{children}</p>
);
const ISI = "flex h-full flex-col px-4 pt-9 pb-6";

function Tema({ tema }) {
  return (
    <div className={ISI}>
      <Judul>Pilih tema</Judul>
      <div className="grid grid-cols-2 gap-2.5">
        {tema.slice(0, 4).map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0, scale: i === 1 ? [1, 1, 1.07] : 1 }}
            transition={{
              duration: 0.45,
              delay: i * 0.12,
              scale: { duration: 1.8, times: [0, 0.8, 1] },
            }}
            className={`relative overflow-hidden rounded-lg ${i === 1 ? "z-10" : ""}`}
          >
            <Sampul tema={t} {...PASANGAN} />
            {i === 1 && (
              <motion.span
                className="absolute inset-0 rounded-lg border-4 border-ceri"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6 }}
              />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const Daftar = () => (
  <div className={`${ISI} gap-2.5`}>
    <Judul>Daftar akun</Judul>
    <Isian nama="Email" nilai="naya@email.com" saat={0.3} />
    <Isian nama="Nomor WhatsApp" nilai="0812 0000 0000" saat={0.8} />
    <Isian nama="Kata sandi" nilai="••••••••••" saat={1.3} />
    <Muncul
      saat={2.9}
      y={-40}
      className="absolute inset-x-3 top-8 z-10 flex items-center gap-2.5 rounded-xl bg-tinta p-3 text-sm leading-tight font-bold text-white"
    >
      <Centang saat={3.1} />
      Email terkonfirmasi
    </Muncul>
    <Tombol saat={1.7}>Daftar</Tombol>
  </div>
);

const Buat = ({ tema }) => (
  <div className={`${ISI} gap-2.5`}>
    <Judul>Buat undangan</Judul>
    <Muncul className="mx-auto w-24 overflow-hidden rounded-lg">
      <Sampul tema={tema[1] ?? tema[0]} {...PASANGAN} />
    </Muncul>
    <Isian nama="Panggilan kalian" nilai="Naya & Raka" saat={0.5} />
    <Isian nama="Tanggal acara" nilai="27 Februari 2027" saat={1} />
    <Tombol saat={1.5}>Buat undangan</Tombol>
  </div>
);

const Isi = () => (
  <div className={`${ISI} gap-2`}>
    <Judul>Isi undanganmu</Judul>
    <Baris Ikon={Clock} nama="Jam acara" saat={0.2} />
    <Baris Ikon={MapPin} nama="Tempat dan peta" saat={0.6} />
    <Baris Ikon={Gambar} nama="Foto kalian" saat={1} />
    <Muncul saat={1.3} className="grid grid-cols-3 gap-1.5">
      {["santai", "piknik", "ketawa"].map((f) => (
        <span
          key={f}
          className="block aspect-square rounded-lg bg-cover bg-center"
          style={{ backgroundImage: `url("/foto/${f}.webp")` }}
        />
      ))}
    </Muncul>
    <Baris Ikon={Music} nama="Lagu" saat={1.6} />
    <Tombol saat={2.1}>Simpan undangan</Tombol>
  </div>
);

function Keranjang({ bingkai, harga, hargaBooth }) {
  const baris = [
    ["Undangan", harga],
    ["RekaBooth, 2 template", hargaBooth * 2],
  ];
  return (
    <div className={ISI}>
      <Judul>Checkout</Judul>
      <div className="mx-auto flex gap-2.5">
        {bingkai.slice(0, 2).map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 30, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: i ? 4 : -4 }}
            transition={{ duration: 0.5, delay: 0.2 + i * 0.35, ease: HALUS }}
            className="relative w-20"
          >
            <MiniStrip bingkai={b} pasangan={PASANGAN} />
            <span className="absolute -top-1.5 -right-1.5">
              <Centang saat={0.7 + i * 0.35} />
            </span>
          </motion.div>
        ))}
      </div>
      <div className="mt-5 grid gap-1.5 text-sm">
        {baris.map(([nama, n], i) => (
          <Muncul
            key={nama}
            saat={1.1 + i * 0.25}
            x={-14}
            y={0}
            className="flex justify-between gap-2"
          >
            <span>{nama}</span>
            <strong>{rupiah(n)}</strong>
          </Muncul>
        ))}
        <Muncul
          saat={1.7}
          className="flex justify-between gap-2 border-t border-garis pt-1.5 text-base font-extrabold"
        >
          <span>Total</span>
          <span>{rupiah(harga + hargaBooth * 2)}</span>
        </Muncul>
      </div>
      <Tombol saat={2.1}>Lanjut bayar</Tombol>
    </div>
  );
}

const Bayar = ({ harga, hargaBooth }) => (
  <div className={`${ISI} gap-3`}>
    <Judul>Bayar</Judul>
    <Muncul className="rounded-xl bg-ceri-tua p-3.5 text-white">
      <p className="text-xs">Total</p>
      <p className="text-2xl font-extrabold tracking-[-0.03em]">
        {rupiah(harga + hargaBooth * 2)}
      </p>
    </Muncul>
    <Muncul saat={0.4} className="rounded-xl bg-kabut p-3 text-sm">
      <p className="text-redup">Transfer bank atau QRIS</p>
      <p className="font-bold">Sesuai jumlah di atas</p>
    </Muncul>
    <Muncul
      saat={0.9}
      className="flex items-center gap-3 rounded-xl border-2 border-dashed border-tepi p-3 text-sm font-bold"
    >
      <span className="grid h-14 w-9 shrink-0 content-center gap-1 rounded bg-hijau-muda px-1.5">
        <span className="h-1 rounded bg-hijau" />
        <span className="h-1 w-2/3 rounded bg-hijau" />
        <span className="h-1 rounded bg-hijau" />
      </span>
      <span className="flex-1 leading-tight">Foto bukti bayar</span>
      <Centang saat={1.4} />
    </Muncul>
    <Tombol saat={1.7}>Kirim bukti ke admin</Tombol>
  </div>
);

function Tayang() {
  const urutan = [
    [BellRing, "Admin mendapat kabar", 0.3],
    [Check, "Pembayaran diterima", 1],
    [PartyPopper, "Undanganmu tayang!", 1.7],
  ];
  return (
    <div className={`${ISI} justify-center gap-0`}>
      {urutan.map(([Ikon, nama, saat], i) => (
        <div key={nama} className="flex gap-3.5">
          <div className="flex flex-col items-center">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 16,
                delay: saat,
              }}
              className={`grid size-12 place-items-center rounded-full ${i === 2 ? "bg-ceri text-white" : "bg-hijau-muda text-hijau-tua"}`}
            >
              <Ikon size={23} strokeWidth={2.4} />
            </motion.span>
            {i < 2 && (
              <motion.span
                className="h-12 w-1 origin-top bg-hijau"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.4, delay: saat + 0.3 }}
              />
            )}
          </div>
          <Muncul
            saat={saat + 0.1}
            x={14}
            y={0}
            className="pt-3 leading-tight font-bold"
          >
            {nama}
          </Muncul>
        </div>
      ))}
    </div>
  );
}

const Uji = ({ tema }) => (
  <div className="relative h-full overflow-hidden">
    <div className="absolute inset-0 origin-top scale-104">
      <Sampul tema={tema[1] ?? tema[0]} {...PASANGAN} />
    </div>
    <div className="absolute inset-x-3 bottom-5 grid gap-1.5 rounded-2xl bg-white p-2">
      <Baris Ikon={Clock} nama="Nama, tanggal, jam" saat={0.5} />
      <Baris Ikon={MapPin} nama="Peta ke tempat acara" saat={1} />
      <Baris Ikon={Music} nama="Lagu berbunyi" saat={1.5} />
    </div>
  </div>
);

const TAMU = ["Bu Ratna", "Keluarga Pak Hadi"];

// Satu obrolan per tamu, berganti di tengah adegan
function Sebar({ tema }) {
  const [ke, setKe] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setKe(1), 2900);
    return () => clearTimeout(t);
  }, []);
  const nama = TAMU[ke];
  const sampul = tema[1] ?? tema[0];
  return (
    <motion.div
      key={ke}
      initial={ke ? { x: "100%" } : false}
      animate={{ x: 0 }}
      transition={{ duration: 0.35, ease: HALUS }}
      className="flex h-full flex-col bg-[#EFE7DD]"
    >
      <div className="flex items-center gap-2 bg-hijau-gelap px-3 pt-7 pb-2.5 text-white">
        <ArrowLeft size={18} />
        <span className="grid size-8 place-items-center rounded-full bg-hijau-lembut text-sm font-bold text-hijau-gelap">
          {nama[0]}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-bold">{nama}</span>
          <span className="block text-[11px] text-white/80">online</span>
        </span>
        <Video size={18} />
        <Phone size={16} />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden px-2.5 pt-2.5">
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.35, ease: HALUS }}
          className="ml-auto w-[92%] origin-bottom-right rounded-xl rounded-tr-none bg-[#D9FDD3] p-1 text-[12.5px] leading-snug"
        >
          <div className="overflow-hidden rounded-lg bg-[#C9EFC2]">
            {/* Halaman awal undangannya, seperti pratinjau link */}
            <div
              className="flex h-40 justify-center"
              style={{ background: sampul.gelap }}
            >
              <div className="h-full w-22.5">
                <Sampul tema={sampul} {...PASANGAN} />
              </div>
            </div>
            <div className="px-2 py-1.5 leading-tight">
              <p className="font-bold">Undangan Naya & Raka</p>
            </div>
          </div>
          <div className="px-1.5 pt-1.5 pb-0.5">
            <p>
              Kepada Yth.
              <br />
              <strong>{nama}</strong>
            </p>
            <p className="mt-1">
              Undangan lengkapnya bisa dibuka di sini:{" "}
              <span className="font-semibold wrap-anywhere text-biru-tua">
                {SITUS_CONTOH}/naya-raka
              </span>
            </p>
            <p className="flex items-center justify-end gap-1 text-[11px] text-redup">
              09.41
              <motion.span
                initial={{ color: "#655f62" }}
                animate={{ color: "#0A6FB8" }}
                transition={{ delay: 1.5, duration: 0.2 }}
              >
                <CheckCheck size={15} strokeWidth={2.4} />
              </motion.span>
            </p>
          </div>
        </motion.div>
        {ke === 0 && (
          <Muncul
            saat={1.9}
            className="mt-2 w-fit rounded-xl rounded-tl-none bg-white px-2.5 py-1.5 text-[12.5px]"
          >
            Alhamdulillah, Ibu datang ya 🤍
          </Muncul>
        )}
      </div>
      <div className="flex items-center gap-1.5 px-2.5 pb-5">
        <span className="flex h-9 flex-1 items-center rounded-full bg-white px-3.5 text-xs text-redup">
          Ketik pesan
        </span>
        <span className="grid size-9 place-items-center rounded-full bg-hijau text-white">
          <Mic size={16} />
        </span>
      </div>
    </motion.div>
  );
}

const Jawaban = () => (
  <div className={`${ISI} gap-2.5`}>
    <Judul>Jawaban tamu</Judul>
    <div className="grid grid-cols-2 gap-2">
      {[
        [UsersRound, "128", "akan hadir"],
        [Heart, "94", "doa masuk"],
      ].map(([Ikon, n, nama], i) => (
        <Muncul
          key={nama}
          saat={0.2 + i * 0.25}
          className="rounded-xl bg-kabut p-3"
        >
          <Ikon size={19} className="text-ceri" />
          <p className="mt-1 text-2xl font-extrabold tracking-[-0.03em]">{n}</p>
          <p className="text-xs text-redup">{nama}</p>
        </Muncul>
      ))}
    </div>
    {[
      ["Bu Ratna", "Selamat ya, semoga lancar sampai hari H!"],
      ["Keluarga Pak Hadi", "Kami datang berempat. Bahagia selalu!"],
      ["Dimas", "Akhirnya! Aku datang paling pagi 😄"],
    ].map(([nama, doa], i) => (
      <Muncul
        key={nama}
        saat={0.8 + i * 0.5}
        className="rounded-xl bg-kabut p-3 text-sm leading-snug"
      >
        <p className="flex items-center justify-between gap-2 font-bold">
          {nama}
          <span className="text-xs text-hijau-tua">Hadir</span>
        </p>
        <p>{doa}</p>
      </Muncul>
    ))}
  </div>
);

// Folder di Google Drive pemilik undangan yang terisi foto tamu satu per satu
const Drive = ({ bingkai }) => (
  <div className="flex h-full flex-col px-3.5 pt-9">
    <Muncul className="flex items-center gap-2.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-kuning-muda text-kuning-tua">
        <Folder size={21} className="fill-kuning" />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block font-bold">Pernikahan Naya & Raka</span>
        <span className="block text-xs text-redup">Google Drive kamu</span>
      </span>
    </Muncul>
    <div className="mt-4 grid grid-cols-3 gap-2">
      {["Bu Ratna", "Dimas", "Pak Hadi", "Sari", "Tante Ida", "Yoga"].map(
        (nama, i) => (
          <motion.div
            key={nama}
            initial={{ opacity: 0, y: -46, scale: 0.7 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 210,
              damping: 19,
              delay: 0.5 + i * 0.38,
            }}
            className="min-w-0"
          >
            <MiniStrip
              bingkai={bingkai[i % bingkai.length]}
              pasangan={PASANGAN}
            />
            <p className="truncate pt-1 text-center text-[11px] font-semibold">
              {nama}
            </p>
          </motion.div>
        ),
      )}
    </div>
  </div>
);

const Testimoni = () => (
  <div className={`${ISI} gap-3`}>
    <Judul>Ceritamu</Judul>
    <Muncul
      saat={0.2}
      className="rounded-xl border-[1.5px] border-garis p-3 text-sm leading-relaxed"
    >
      <motion.p
        initial={{ clipPath: "inset(0 0 100% 0)" }}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={{ duration: 1.4, delay: 0.5, ease: "linear" }}
      >
        Tulis kesanmu di sini. Tampil di halaman depan setelah dicek admin.
      </motion.p>
    </Muncul>
    <Muncul
      saat={1.3}
      className="mt-auto rounded-xl bg-kabut py-3 text-center text-sm font-bold"
    >
      Lewati saja
    </Muncul>
    <div className="[&>*]:mt-0">
      <Tombol saat={1.5}>Kirim testimoni</Tombol>
    </div>
  </div>
);

export const ADEGAN = {
  tema: Tema,
  daftar: Daftar,
  buat: Buat,
  isi: Isi,
  checkout: Keranjang,
  bayar: Bayar,
  tayang: Tayang,
  uji: Uji,
  sebar: Sebar,
  jawaban: Jawaban,
  drive: Drive,
  testimoni: Testimoni,
};
