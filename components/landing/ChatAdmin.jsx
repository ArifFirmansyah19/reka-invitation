"use client";

import { MessageCircle, LifeBuoy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { DASAR, FOKUS, TAUTAN, UKURAN, pilihan } from "./gaya";

const tanyaCepat = (kata) => [
  kata("Berapa harganya?", "How much is it?"),
  kata("Bisa dibuatkan?", "Can you make it for me?"),
  kata("Apa itu RekaBooth?", "What is RekaBooth?"),
];

// Jawaban otomatis untuk pertanyaan umum. Selebihnya diteruskan ke WhatsApp.
function jawab(pertanyaan, adaWhatsApp, paket, kata) {
  const teks = pertanyaan.toLowerCase();
  if (/booth|foto|photo|drive/.test(teks))
    return kata(
      "RekaBooth itu photobooth di HP tamu. Fotonya langsung memakai bingkai pilihanmu dan masuk ke Google Drive kamu.",
      "RekaBooth is a photobooth on your guests' phones. Photos get the frame you picked and go to your Google Drive.",
    );
  if (/harga|paket|bayar|biaya|price|cost|much|pay/.test(teks)) {
    const daftar = paket
      .map((p) => `${p.nama} ${rupiah(p.tarif.harga)}`)
      .join(", ");
    return kata(
      `Harganya mengikuti paket temanya: ${daftar}. Semuanya sekali bayar.`,
      `The price depends on the theme's package: ${daftar}. All one-time payments.`,
    );
  }
  const dibuatkan = paket.filter((p) => p.dibuatkan_admin).map((p) => p.nama);
  if (
    /buat|admin|titip|beres|revisi|make|team|revision/.test(teks) &&
    dibuatkan.length
  )
    return kata(
      `Bisa, di ${dibuatkan.length === paket.length ? "semua paket" : `paket ${dibuatkan.join(", ")}`}. Siapkan nama, tanggal, tempat, dan fotonya, sisanya admin yang kerjakan. Revisinya ${paket[0].revisi} sampai ${paket.at(-1).revisi} kali, tergantung paketnya. Mau edit sendiri juga bisa.`,
      `Yes, in ${dibuatkan.length === paket.length ? "every package" : dibuatkan.join(", ")}. Prepare the names, date, venue, and photos, and we do the rest. You get ${paket[0].revisi} to ${paket.at(-1).revisi} revisions, depending on the package. You can also edit it yourself.`,
    );
  return adaWhatsApp
    ? kata(
        "Pertanyaan ini perlu dijawab admin. Lanjut di WhatsApp, ya.",
        "Our team can answer that one. Please continue on WhatsApp.",
      )
    : kata(
        "Saya baru bisa menjawab soal harga, pembuatan undangan, dan RekaBooth.",
        "I can only answer about pricing, making invitations, and RekaBooth.",
      );
}

const sapaan = (nama, kata) => [
  {
    dariSaya: false,
    teks: kata(
      `Halo, ini jawaban otomatis ${nama}. Mau tanya soal apa?`,
      `Hi, this is an automatic reply from ${nama}. What would you like to know?`,
    ),
  },
];

export default function ChatAdmin({ terbuka, onGanti }) {
  const kata = useKata();
  const { admin: ADMIN, paket } = useKatalog();
  const [nomorAdmin, setNomorAdmin] = useState(0);
  const [pesan, setPesan] = useState("");
  const [obrolan, setObrolan] = useState(() => sapaan(ADMIN[0].nama, kata));
  const daftarRef = useRef(null);
  const tombolRef = useRef(null);
  // Pertanyaan terakhir ikut terbawa, jadi tidak perlu diketik ulang
  const terakhir = obrolan.findLast((b) => b.dariSaya)?.teks;
  const whatsapp = tautanWhatsApp(
    ADMIN[nomorAdmin].whatsapp,
    terakhir
      ? kata(
          `Halo, saya mau tanya. ${terakhir}`,
          `Hi, I have a question. ${terakhir}`,
        )
      : kata(undefined, "Hi, I would like to ask about your invitations."),
  );

  useEffect(() => {
    const daftar = daftarRef.current;
    if (daftar) daftar.scrollTop = daftar.scrollHeight;
  }, [obrolan, terbuka]);

  const kirim = (teks) => {
    const bersih = teks.trim();
    if (!bersih) return;
    setObrolan((lama) => [
      ...lama,
      { dariSaya: true, teks: bersih },
      { dariSaya: false, teks: jawab(bersih, Boolean(whatsapp), paket, kata) },
    ]);
    setPesan("");
  };

  const pilihAdmin = (i) => {
    setNomorAdmin(i);
    setObrolan(sapaan(ADMIN[i].nama, kata));
  };

  const saatTombol = (e) => {
    if (e.key === "Escape" && terbuka) {
      onGanti(false);
      tombolRef.current?.focus();
    }
  };

  return (
    <div
      data-chat
      onKeyDown={saatTombol}
      className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3"
    >
      <AnimatePresence>
        {terbuka && (
          <motion.div
            role="dialog"
            aria-label={kata("Chat admin", "Chat with us")}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="flex max-h-[calc(100dvh-6.5rem)] w-[min(358px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-xl border-[1.5px] border-tinta bg-white"
          >
            <div className="flex gap-2 border-b-[1.5px] border-tinta p-3">
              {ADMIN.map((admin, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={i === nomorAdmin}
                  onClick={() => pilihAdmin(i)}
                  className={`min-h-11 flex-1 ${pilihan(i === nomorAdmin)} ${FOKUS}`}
                >
                  <span className="min-w-0 text-sm leading-tight">
                    <span className="block text-base">Admin {i + 1}</span>
                    {admin.nama !== `Admin ${i + 1}` && admin.nama}
                  </span>
                </button>
              ))}
            </div>
            <div
              ref={daftarRef}
              aria-live="polite"
              className="flex h-57.5 min-h-24 shrink flex-col gap-2 overflow-y-auto p-3.5 leading-snug"
            >
              {obrolan.map((baris, i) => (
                <p
                  key={i}
                  className={`max-w-[84%] rounded-[14px] px-3.5 py-2.5 wrap-anywhere ${
                    baris.dariSaya
                      ? "self-end bg-tinta text-white"
                      : "self-start bg-kabut"
                  }`}
                >
                  {baris.teks}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 px-3.5 pb-3">
              {tanyaCepat(kata).map((tanya) => (
                <button
                  key={tanya}
                  type="button"
                  onClick={() => kirim(tanya)}
                  className={`min-h-11 cursor-pointer rounded max-lg:rounded-xl border-[1.5px] border-tepi px-4 py-2 text-sm font-semibold hover:border-tinta ${FOKUS}`}
                >
                  {tanya}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                kirim(pesan);
              }}
              className="flex gap-2 border-t border-garis px-3.5 py-3"
            >
              <input
                type="text"
                aria-label={kata("Tulis pesan", "Write a message")}
                placeholder={kata("Tulis pesan", "Write a message")}
                autoComplete="off"
                maxLength={300}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                className={`min-h-12 min-w-0 flex-1 rounded max-lg:rounded-xl border-[1.5px] border-tepi px-4 placeholder:text-redup ${FOKUS}`}
              />
              <button
                type="submit"
                className={`min-h-12 cursor-pointer rounded max-lg:rounded-xl bg-ceri px-5 font-bold text-white hover:bg-ceri-tua ${FOKUS}`}
              >
                {kata("Kirim", "Send")}
              </button>
            </form>
            <div className="mx-3.5 mb-3.5 flex flex-wrap gap-2">
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 ${DASAR} ${UKURAN.kecil} bg-hijau-gelap whitespace-nowrap text-white hover:bg-hijau-tua ${FOKUS}`}
                >
                  <MessageCircle aria-hidden="true" size={18} />
                  {kata("Chat di WhatsApp", "Chat on WhatsApp")}
                </a>
              )}
              <Link href="/bantuan" className={`${TAUTAN} ${FOKUS}`}>
                <LifeBuoy aria-hidden="true" size={18} />
                {kata("Bantuan", "Help")}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={tombolRef}
        type="button"
        aria-expanded={terbuka}
        title={kata("Chat admin", "Chat with us")}
        onClick={() => onGanti(!terbuka)}
        className={`inline-flex min-h-13 min-w-13 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.5px] border-white bg-tinta text-base font-bold 2xl:px-5 text-white ${FOKUS}`}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M3 4h16v11H10l-4 4v-4H3z" />
        </svg>
        {/* Tulisannya hanya di layar lebar, supaya tidak menutupi isi halaman */}
        <span className="max-2xl:sr-only">
          {terbuka ? kata("Tutup", "Close") : kata("Chat admin", "Chat")}
        </span>
      </button>
    </div>
  );
}
