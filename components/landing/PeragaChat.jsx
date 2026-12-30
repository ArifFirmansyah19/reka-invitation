"use client";

import {
  Camera,
  Check,
  CheckCheck,
  Heart,
  Mic,
  MousePointerClick,
  Paperclip,
  Phone,
  SendHorizontal,
  Smile,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { SITUS_CONTOH } from "@/lib/contoh";
import { Lambang } from "./Logo";
import { BukaTema, BukaUndangan, LAMA_BUKA } from "./PeragaBuka";
import Sampul from "./Sampul";

const jam = () =>
  new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

const foto = (nama, posisi) => ({ url: `/foto/${nama}.webp`, posisi });

// Tiga obrolan yang bergiliran. Undangannya dikirim sebagai link, dibuka di
// atas obrolan, lalu direvisi, supaya terlihat bahwa hasilnya bisa diubah.
// kamu: diketik dulu di kolom bawah, baru terkirim. kirim: foto pelanggan.
// undangan: link undangan buatan admin, baru: bagian yang baru direvisi.
// pilih: link daftar tema berbunga, dan tema yang nanti disukai.
const OBROLAN = [
  // Tanggalnya salah ketik
  (kata) => {
    const isi = {
      tema: "temaram",
      wanita: "Naya",
      pria: "Raka",
      foto: foto("kendari", "52% 42%"),
    };
    return [
      {
        kamu: true,
        teks: kata(
          "Min, aku mau nikah nih! Bantuin bikin undangan dong 🙈",
          "Hey, I'm getting married! Help me with the invitation? 🙈",
        ),
      },
      {
        teks: kata(
          "Wah, selamat ya! Kamu sukanya yang ramai atau yang kalem?",
          "Congrats! Do you like it bold or calm?",
        ),
      },
      {
        kamu: true,
        teks: kata("Kalem tapi mewah, bisa?", "Calm but fancy. Possible?"),
      },
      {
        teks: kata(
          "Bisa banget. Kirim foto, nama, sama tanggalnya, ya.",
          "Absolutely. Send a photo, your names, and the date.",
        ),
      },
      {
        kamu: true,
        kirim: isi.foto,
        teks: kata("Naya & Raka, 20 Februari", "Naya & Raka, 20 February"),
      },
      {
        undangan: { ...isi, tanggal: "2027-02-20" },
        teks: kata("Taraa! Coba dibuka.", "Ta-da! Open it."),
      },
      {
        kamu: true,
        teks: kata(
          "Suka banget! Eh, harusnya tanggal 27. Aku salah ketik 😅",
          "Love it! Oops, it should be the 27th 😅",
        ),
      },
      { teks: kata("Santai, kami betulkan.", "No worries, fixing it now.") },
      {
        undangan: { ...isi, tanggal: "2027-02-27" },
        baru: "tanggal",
        teks: kata(
          "Sudah tanggal 27. Linknya tetap sama.",
          "The 27th it is. Same link as before.",
        ),
      },
      {
        kamu: true,
        teks: kata(
          "Mantap! Langsung kusebar ke grup keluarga.",
          "Perfect! Off to the family group chat.",
        ),
      },
    ];
  },
  // Mencari tema yang ada bunganya
  (kata) => {
    const isi = {
      tema: "seulanga",
      wanita: "Sinta",
      pria: "Bagas",
      tanggal: "2027-03-14",
      foto: foto("santai", "50% 12%"),
    };
    return [
      {
        kamu: true,
        teks: kata(
          "Kak, ada tema yang ada bunganya gak? 🌸",
          "Do you have themes with flowers? 🌸",
        ),
      },
      {
        pilih: "seulanga",
        teks: kata(
          "Ada dong! Lihat-lihat dulu, ya. Suka yang mana?",
          "Of course! Have a look. Which one do you like?",
        ),
      },
      {
        kamu: true,
        teks: kata(
          "Cantik semua 😭 Tapi aku naksir Seulanga!",
          "They're all pretty 😭 But I'm in love with Seulanga!",
        ),
      },
      {
        teks: kata(
          "Pilihan bagus. Mau pakai foto yang mana?",
          "Great pick. Which photo should we use?",
        ),
      },
      {
        kamu: true,
        kirim: isi.foto,
        teks: kata(
          "Ini aja. Sinta & Bagas, 14 Maret",
          "This one. Sinta & Bagas, 14 March",
        ),
      },
      {
        undangan: isi,
        teks: kata("Sudah mekar. Buka, ya!", "It's in full bloom. Open it!"),
      },
      {
        kamu: true,
        teks: kata(
          "Ibu langsung senyum! Akadnya maju jam 7, bisa diganti?",
          "Mom is smiling! Can the ceremony move to 7?",
        ),
      },
      {
        undangan: { ...isi, jam: "07.00" },
        baru: "jam",
        teks: kata(
          "Sudah jam 7. Jangan begadang, ya 😄",
          "7 it is. Don't stay up late 😄",
        ),
      },
      {
        kamu: true,
        teks: kata("Haha siap! Makasih, min!", "Haha, okay! Thank you!"),
      },
    ];
  },
  // Ganti nama panggilan
  (kata) => {
    const isi = {
      tema: "temaram",
      pria: "Dimas",
      tanggal: "2027-04-09",
      foto: foto("bunga", "45% 6%"),
    };
    return [
      {
        kamu: true,
        teks: kata(
          "Min, bikin undangan digital ribet gak sih?",
          "Is making a digital invitation a hassle?",
        ),
      },
      {
        teks: kata(
          "Yang ribet bagian kami. Kamu tinggal cerita 😄",
          "The hassle is ours. You just tell us 😄",
        ),
      },
      {
        kamu: true,
        kirim: isi.foto,
        teks: kata("Putri & Dimas, 9 April", "Putri & Dimas, 9 April"),
      },
      {
        teks: kata(
          "Fotonya kayak poster film! Suka tema yang gelap atau terang?",
          "Looks like a movie poster! Dark theme or light?",
        ),
      },
      {
        kamu: true,
        teks: kata("Gelap, biar dramatis 🎬", "Dark, for the drama 🎬"),
      },
      {
        undangan: { ...isi, wanita: "Putri" },
        teks: kata("Silakan, tayang perdananya.", "Here you go, the premiere."),
      },
      {
        kamu: true,
        teks: kata(
          "Merinding! Tapi semua orang manggil aku Puput 😂",
          "Goosebumps! But everyone calls me Puput 😂",
        ),
      },
      { teks: kata("Oke, Puput. Sebentar ya.", "Okay, Puput. One second.") },
      {
        undangan: { ...isi, wanita: "Puput" },
        baru: "nama",
        teks: kata("Nah, ini baru kamu.", "Now that's you."),
      },
      {
        kamu: true,
        teks: kata("Haha, pas! Sebar sekarang.", "Haha, yes! Sending it now."),
      },
    ];
  },
];

const alamatPesan = (p) =>
  p.pilih
    ? `${SITUS_CONTOH}/tema-bunga`
    : `${SITUS_CONTOH}/${p.undangan.wanita}-${p.undangan.pria}`.toLowerCase();

// Kartu pratinjau link, seperti yang muncul di WhatsApp
function KartuLink({ p, tema, ditekan }) {
  const kata = useKata();
  const { undangan: u } = p;
  const t = tema.find((x) => x.id === (u?.tema ?? "bunga")) ?? tema[0];
  return (
    <motion.span
      animate={{ scale: ditekan ? 0.96 : 1 }}
      className="relative mb-1.5 flex w-68 max-w-full items-center gap-3 overflow-hidden rounded-xl bg-kabut"
    >
      <span className="relative block h-24 w-18 shrink-0 overflow-hidden">
        <span className="absolute inset-x-0 top-0 block">
          <Sampul
            tema={t}
            wanita={u?.wanita ?? "Naya"}
            pria={u?.pria ?? "Raka"}
            tanggal={u?.tanggal ?? "2027-02-27"}
            foto={u ? [u.foto] : []}
          />
        </span>
      </span>
      <span className="min-w-0 flex-1 py-2 pr-2 leading-tight">
        <span className="block font-bold">
          {u
            ? `${kata("Undangan", "Wedding of")} ${u.wanita} & ${u.pria}`
            : kata("Tema yang ada bunganya", "Themes with flowers")}
        </span>
        <span className="mt-1 line-clamp-2 text-[13px] font-semibold wrap-anywhere text-biru-tua">
          {alamatPesan(p)}
        </span>
      </span>
      {ditekan && (
        <motion.span
          initial={{ opacity: 0, x: 26, y: 26 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute right-3 bottom-1 text-tinta"
        >
          <MousePointerClick size={34} className="fill-white" />
        </motion.span>
      )}
    </motion.span>
  );
}

// Tiga titik yang naik turun selama admin mengetik
const Titik = () => (
  <span className="flex h-6 items-center gap-1.5">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="size-2 rounded-full bg-redup"
        animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1, repeat: Infinity, delay: i * 0.16 }}
      />
    ))}
  </span>
);

function Gelembung({ p, tema, ditekan }) {
  const link = p.undangan || p.pilih;
  const gambar = p.kirim || link;
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      className={`relative max-w-[84%] rounded-2xl text-[15px] leading-snug sm:text-base ${gambar ? "p-1.5" : "px-3.5 py-2"} ${
        p.kamu
          ? "origin-bottom-right self-end rounded-br-sm bg-hijau-lembut text-hijau-gelap"
          : "origin-bottom-left self-start rounded-bl-sm bg-white text-tinta"
      }`}
    >
      {p.kirim && (
        <span
          className="mb-1.5 block h-26 w-46 rounded-xl bg-cover"
          style={{
            backgroundImage: `url("${p.kirim.url}")`,
            backgroundPosition: p.kirim.posisi,
          }}
        />
      )}
      {link && <KartuLink p={p} tema={tema} ditekan={ditekan} />}
      {p.suka && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 14 }}
          className="absolute top-4 -right-3 z-10 grid size-8 place-items-center rounded-full bg-white shadow-[0_2px_6px_rgb(31_27_29/0.25)]"
        >
          <Heart size={16} className="fill-ceri text-ceri" />
        </motion.span>
      )}
      <span
        className={`flex flex-wrap items-end justify-end gap-x-2.5 ${gambar ? "px-2 pb-0.5" : ""}`}
      >
        <span className="mr-auto">{p.teks}</span>
        <span className="flex items-center gap-1 text-xs tabular-nums opacity-70">
          {p.jam}
          {p.kamu &&
            (p.dibaca ? (
              <CheckCheck
                size={15}
                strokeWidth={2.4}
                className="text-[#0A6FB8]"
              />
            ) : (
              <Check size={14} strokeWidth={2.4} />
            ))}
        </span>
      </span>
    </motion.div>
  );
}

// Percakapan memesan lewat admin, diputar berulang selama terlihat di layar
export default function PeragaChat() {
  const kata = useKata();
  const { tema } = useKatalog();
  const obrolan = useMemo(() => OBROLAN.map((buat) => buat(kata)), [kata]);
  // Diingat, jadi obrolannya berganti juga setelah halamannya digulir
  const giliran = useRef(0);
  const [pesan, setPesan] = useState([]);
  const [ketikan, setKetikan] = useState("");
  const [membalas, setMembalas] = useState(false);
  const ref = useRef(null);
  const terlihat = useInView(ref, { amount: 0.45 });
  const diam = useReducedMotion();
  // Pesan yang linknya sedang ditekan, dan yang halamannya sedang terbuka
  const [ditekan, setDitekan] = useState(null);
  const [terbuka, setTerbuka] = useState(null);

  useEffect(() => {
    if (!terlihat) return;
    let batal = false;
    let pewaktu;
    // Berhenti sendiri begitu bagiannya tidak terlihat lagi
    const tunggu = (ms) =>
      new Promise((lanjut) => {
        pewaktu = setTimeout(() => !batal && lanjut(), ms);
      });
    const ubah = (isi) =>
      setPesan((lama) => lama.map((x) => ({ ...x, ...isi(x) })));
    async function putar() {
      if (diam) {
        await tunggu(0);
        setPesan(
          obrolan[0].map((p, i) => ({ ...p, id: i, jam: jam(), dibaca: true })),
        );
        return;
      }
      for (;;) {
        const ke = giliran.current++;
        const isi = obrolan[ke % obrolan.length];
        await tunggu(350);
        setPesan([]);
        setKetikan("");
        setMembalas(false);
        setDitekan(null);
        setTerbuka(null);
        await tunggu(500);
        for (const [i, p] of isi.entries()) {
          if (p.kamu) {
            const huruf = [...p.teks];
            for (let n = 1; n <= huruf.length; n++) {
              setKetikan(huruf.slice(0, n).join(""));
              await tunggu(huruf[n - 1] === " " ? 62 : 36);
            }
            await tunggu(380);
            setKetikan("");
          } else {
            setMembalas(true);
            await tunggu(p.undangan ? 1500 : 700 + p.teks.length * 18);
            setMembalas(false);
          }
          setPesan((lama) => [...lama, { ...p, id: `${ke}-${i}`, jam: jam() }]);
          if (p.kamu) {
            await tunggu(600);
            ubah(() => ({ dibaca: true }));
            await tunggu(400);
          } else if (p.undangan || p.pilih) {
            // Linknya ditekan, halamannya dilihat, lalu kembali ke obrolan
            await tunggu(1100);
            setDitekan(`${ke}-${i}`);
            await tunggu(650);
            setTerbuka({ ...p, id: `${ke}-${i}` });
            await tunggu(
              LAMA_BUKA[p.pilih ? "tema" : p.baru ? "ulang" : "undangan"],
            );
            setDitekan(null);
            setTerbuka(null);
            await tunggu(700);
          } else await tunggu(900);
        }
        // Undangan yang sudah direvisi diberi hati
        const jadi = isi.findLastIndex((p) => p.undangan);
        ubah((x) => ({ suka: x.id === `${ke}-${jadi}` }));
        await tunggu(4200);
      }
    }
    putar();
    return () => {
      batal = true;
      clearTimeout(pewaktu);
    };
  }, [terlihat, diam, obrolan]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative mx-auto flex w-full max-w-110 flex-col overflow-hidden rounded-3xl bg-[#E9E4DC] text-tinta shadow-[0_24px_50px_-18px_rgb(0_0_0/0.55)]"
    >
      <div className="flex items-center gap-3 bg-hijau-gelap px-4 py-3 text-white ring-1 ring-white/15 ring-inset">
        <span className="relative">
          <Lambang className="size-10" />
          <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-[#3DDC84] ring-2 ring-hijau-gelap" />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-bold">Admin Reka</span>
          <span className="block text-sm text-white/80">
            {membalas
              ? kata("sedang mengetik...", "typing...")
              : kata("online", "online")}
          </span>
        </span>
        <Phone size={19} className="opacity-80" />
      </div>

      {/* Pesan pertama mulai dari atas. Begitu penuh, yang lama terdorong naik. */}
      <div className="flex h-88 flex-col justify-end overflow-hidden px-3.5 sm:px-4">
        <div className="flex min-h-full shrink-0 flex-col gap-2 py-3.5">
          <span className="mb-1 self-center rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-redup">
            {kata("Hari ini", "Today")}
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            {pesan.map((p) => (
              <Gelembung
                key={p.id}
                p={p}
                tema={tema}
                ditekan={p.id === ditekan}
              />
            ))}
            {membalas && (
              <motion.div
                key="mengetik"
                layout="position"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                className="flex items-end gap-2 self-start"
              >
                <Lambang className="size-7" />
                <span className="rounded-2xl rounded-bl-sm bg-white px-4 py-2.5">
                  <Titik />
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-end gap-2 px-2.5 pb-3">
        <div className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-3xl bg-white px-3.5 text-redup">
          <Smile size={21} className="shrink-0" />
          {/* Paling tinggi dua baris, supaya kotaknya tidak ikut memanjang */}
          <span className="flex max-h-10.5 min-w-0 flex-1 flex-col justify-end overflow-hidden text-[15px] leading-snug">
            {ketikan ? (
              <span className="text-tinta">
                {ketikan}
                <span className="ml-px inline-block h-4.5 w-0.5 translate-y-0.5 animate-pulse bg-hijau" />
              </span>
            ) : (
              kata("Ketik pesan", "Message")
            )}
          </span>
          <Paperclip size={19} className="shrink-0" />
          {!ketikan && <Camera size={20} className="shrink-0" />}
        </div>
        <motion.span
          key={ketikan ? "kirim" : "suara"}
          initial={{ scale: 0.7, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.2 }}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-hijau text-white"
        >
          {ketikan ? <SendHorizontal size={21} /> : <Mic size={21} />}
        </motion.span>
      </div>
      <AnimatePresence>
        {terbuka?.pilih && (
          <BukaTema
            key={terbuka.id}
            tema={tema}
            pilih={terbuka.pilih}
            alamat={alamatPesan(terbuka)}
          />
        )}
        {terbuka?.undangan && (
          <BukaUndangan
            key={terbuka.id}
            tema={tema.find((t) => t.id === terbuka.undangan.tema) ?? tema[0]}
            isi={terbuka.undangan}
            baru={terbuka.baru}
            alamat={alamatPesan(terbuka)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
