"use client";

import { Keyboard, SendHorizontal, Smile } from "lucide-react";
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { alamatBerkasChat, unduhSemua } from "@/lib/berkasChat";
import { KABAR_CHAT, ikutSaluran } from "@/lib/sinyal";
import BarChat, { Titik } from "./BarChat";
import Gelembung from "./Gelembung";
import InfoKontak from "./InfoKontak";
import {
  DaftarLampiran,
  MAKS_LAMPIRAN,
  TombolLampiran,
  siapkanLampiran,
} from "./Lampiran";
import LihatFoto from "./LihatFoto";
import PilihEmoji from "./PilihEmoji";
import { LATAR_CHAT } from "./latar";

const MAKS = 1000;
// Sama dengan jumlah sekali ambil di database
const SEKALI = 100;
const GALAT = {
  sering: "Terlalu cepat. Tunggu sebentar, lalu kirim lagi.",
  isi: "Pesannya kosong atau terlalu panjang.",
  berkas: "Berkasnya belum terkirim. Coba lagi.",
};

// Jamnya mengikuti HP yang membuka, jadi baru digambar di browser
const diam = () => () => {};
const useDiBrowser = () =>
  useSyncExternalStore(
    diam,
    () => true,
    () => false,
  );

const jam = (w) =>
  new Date(w).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
const hari = (w) => {
  const d = new Date(w);
  const beda = Math.round(
    (new Date().setHours(0, 0, 0, 0) - new Date(w).setHours(0, 0, 0, 0)) /
      864e5,
  );
  if (beda === 0) return "Hari ini";
  if (beda === 1) return "Kemarin";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    ...(d.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
  });
};

// "hari ini 21.20" untuk keterangan terakhir terlihat
const terlihat = (w) => `${hari(w).toLowerCase()} pukul ${jam(w)}`;

// Admin lebih dari satu, jadi sebutannya (Admin 1) ditulis di atas pesan pertamanya. Admin
// melihat sebutan rekannya, bukan sebutannya sendiri.
const namaPengirim = (p, sebelum, untuk) => {
  if (!p.dari || (untuk && p.milikku)) return "";
  const sama =
    sebelum?.dari === p.dari &&
    sebelum.saya === p.saya &&
    hari(sebelum.waktu) === hari(p.waktu);
  return sama ? "" : p.dari;
};

// jenis: "pesan" pilihan untuk satu pesan, "hapus" untuk yang ditandai,
// "kosong" untuk seluruh obrolan
function PilihanPesan({
  jenis,
  pesan = [],
  bisaSemua,
  onTandai,
  onHapus,
  onHapusFile,
  onUnduh,
  onTutup,
}) {
  const [satu] = pesan;
  const tombol = `w-full ${gayaTombol("garis")}`;
  if (jenis === "file")
    return (
      <Jendela judul="Hapus semua file?" onTutup={onTutup}>
        <p className="mb-5 text-pretty text-redup">
          Foto dan dokumen di chat ini hilang juga dari HP pelanggan. Tulisannya
          tetap ada. Unduh dulu kalau masih dibutuhkan.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={onUnduh} className={tombol}>
            Unduh semua dulu
          </button>
          <button
            type="button"
            onClick={onHapusFile}
            className={gayaTombol("utama")}
          >
            Hapus semua file
          </button>
        </div>
      </Jendela>
    );
  return (
    <Jendela
      judul={
        jenis === "kosong"
          ? "Hapus semua pesan?"
          : jenis === "hapus"
            ? `Hapus ${pesan.length} pesan?`
            : "Pesan ini"
      }
      onTutup={onTutup}
    >
      <div className="grid gap-3">
        {jenis === "pesan" && !satu.dihapus && (
          <>
            {satu.isi && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(satu.isi).catch(() => {});
                  onTutup();
                }}
                className={tombol}
              >
                Salin tulisan
              </button>
            )}
            {satu.berkas?.jalur && (
              <a
                href={alamatBerkasChat(satu.berkas, true)}
                onClick={onTutup}
                className={tombol}
              >
                Unduh
              </a>
            )}
            {satu.berkas?.jalur && onHapusFile && (
              <button type="button" onClick={onHapusFile} className={tombol}>
                Hapus filenya saja
              </button>
            )}
          </>
        )}
        {jenis === "pesan" && (
          <button type="button" onClick={onTandai} className={tombol}>
            Pilih beberapa pesan
          </button>
        )}
        {jenis === "kosong" && (
          <p className="text-redup">
            Yang terhapus hanya di sisimu. Lawan bicaramu masih bisa membacanya.
          </p>
        )}
        <button
          type="button"
          onClick={() => onHapus(false)}
          className={jenis === "kosong" ? gayaTombol("utama") : tombol}
        >
          {jenis === "kosong" ? "Hapus semua" : "Hapus untuk saya"}
        </button>
        {bisaSemua && (
          <button
            type="button"
            onClick={() => onHapus(true)}
            className={gayaTombol("utama")}
          >
            Hapus untuk semua orang
          </button>
        )}
      </div>
    </Jendela>
  );
}

const tanpaBerkas = (x) =>
  x.berkas
    ? {
        ...x,
        berkas: { ...x.berkas, jalur: undefined, url: undefined, hilang: true },
      }
    : x;

const depan = (nama) => (nama ?? "").trim().split(" ")[0] || "Admin";

async function kirimBerkas(lokal, untuk) {
  const izin = await fetch("/api/chat/unggah", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ untuk, tipe: lokal.tipe, ukuran: lokal.ukuran }),
  }).then((r) => r.json());
  if (!izin.url) throw new Error("izin");
  const res = await fetch(izin.url, {
    method: "PUT",
    headers: { "Content-Type": lokal.tipe },
    body: lokal.file,
  });
  if (!res.ok) throw new Error("unggah");
  const { nama, lebar, tinggi } = lokal;
  return { jalur: izin.jalur, nama, lebar, tinggi };
}

// Isi satu obrolan, dipakai pelanggan dan admin. untuk: id pelanggan, hanya
// diisi di halaman admin. cepat: pertanyaan yang tinggal ditekan. saya: nama
// yang terlihat lawan bicara saat sedang mengetik. kontak: tautan WhatsApp.
export default function RuangChat({
  awal,
  untuk,
  saya,
  sambutan,
  cepat = [],
  kembali,
  kontak = [],
  wa,
  tambahan,
}) {
  const siap = useDiBrowser();
  const [pesan, setPesan] = useState(awal.pesan);
  const [dibaca, setDibaca] = useState(awal.dibaca);
  const [sampai, setSampai] = useState(awal.diterima ?? 0);
  const [tulis, setTulis] = useState("");
  const [emoji, setEmoji] = useState(false);
  const [galat, setGalat] = useState("");
  const [orang, setOrang] = useState(awal.orang);
  const [admin, setAdmin] = useState(awal.admin ?? []);
  const [mengetik, setMengetik] = useState("");
  const [lampiran, setLampiran] = useState([]);
  const [adaLama, setAdaLama] = useState(awal.pesan.length >= SEKALI);
  const [pilih, setPilih] = useState(null);
  const [buka, setBuka] = useState(null);
  const saluran = useRef(null);
  const terakhirKetik = useRef(0);
  const gulir = useRef(null);
  const kolom = useRef(null);
  const diBawah = useRef(true);
  const akhir = useRef(awal.pesan.at(-1)?.id ?? 0);
  const sedang = useRef(false);
  const lagi = useRef(false);

  const ambil = useCallback(async () => {
    if (sedang.current) {
      lagi.current = true;
      return;
    }
    sedang.current = true;
    do {
      lagi.current = false;
      const q = new URLSearchParams({
        setelah: akhir.current,
        tandai: document.hidden ? "0" : "1",
        ...(untuk && { untuk }),
      });
      const d = await fetch(`/api/chat?${q}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      if (!d) break;
      setDibaca((n) => Math.max(n, d.dibaca));
      setSampai((n) => Math.max(n, d.diterima));
      if (d.orang) setOrang(d.orang);
      if (d.admin) setAdmin(d.admin);
      if (d.tanpa_berkas.length) {
        const hilang = new Set(d.tanpa_berkas);
        setPesan((lama) =>
          lama.some((x) => hilang.has(x.id) && x.berkas?.jalur)
            ? lama.map((x) => (hilang.has(x.id) ? tanpaBerkas(x) : x))
            : lama,
        );
      }
      if (d.dihapus.length) {
        const hilang = new Set(d.dihapus);
        setPesan((lama) =>
          lama.some((x) => hilang.has(x.id) && !x.dihapus)
            ? lama.map((x) =>
                hilang.has(x.id)
                  ? { ...x, isi: "", berkas: null, dihapus: true }
                  : x,
              )
            : lama,
        );
      }
      if (d.pesan.length) {
        akhir.current = Math.max(akhir.current, d.pesan.at(-1).id);
        setPesan((lama) => {
          const ada = new Set(lama.map((x) => x.id));
          const baru = d.pesan.filter((x) => !ada.has(x.id));
          // Pesan sendiri yang jawabannya belum sempat kembali
          const sisa = lama.filter(
            (x) =>
              x.id ||
              x.lokal ||
              !baru.some((y) => y.milikku && y.isi === x.isi),
          );
          return [
            ...[...sisa.filter((x) => x.id), ...baru].sort(
              (a, b) => a.id - b.id,
            ),
            ...sisa.filter((x) => !x.id),
          ];
        });
      }
    } while (lagi.current);
    sedang.current = false;
  }, [untuk]);

  // Yang pertama sekaligus mencatat pesannya sudah dibaca
  useEffect(() => {
    ambil();
    window.addEventListener(KABAR_CHAT, ambil);
    // Keterangan online ikut berubah walau tidak ada pesan
    const berkala = setInterval(() => !document.hidden && ambil(), 60000);
    return () => {
      clearInterval(berkala);
      window.removeEventListener(KABAR_CHAT, ambil);
    };
  }, [ambil]);

  // "Sedang mengetik" lewat sambungan langsung, tidak pernah disimpan
  useEffect(() => {
    let jeda;
    const s = ikutSaluran(awal.topik, (d) => {
      // Ketikan sendiri di perangkat lain tidak perlu terlihat
      if (!untuk && !d.admin) return;
      clearTimeout(jeda);
      if (d.henti) return setMengetik("");
      // Pelanggan cukup tahu adminnya, bukan nama orangnya
      const nama = untuk ? String(d.nama ?? "").slice(0, 30) : "Admin";
      setMengetik(
        d.admin && untuk
          ? `${nama || "Admin lain"} sedang membalas`
          : `${nama ? `${nama} ` : ""}sedang mengetik`,
      );
      jeda = setTimeout(() => setMengetik(""), 5000);
    });
    saluran.current = s;
    return () => {
      clearTimeout(jeda);
      s.tutup();
    };
  }, [awal.topik, untuk]);
  const kabariKetik = (henti) => {
    if (!henti && Date.now() - terakhirKetik.current < 2500) return;
    terakhirKetik.current = henti ? 0 : Date.now();
    saluran.current?.kirim({
      admin: Boolean(untuk),
      nama: depan(saya),
      ...(henti && { henti: true }),
    });
  };

  // Tetap di pesan terbaru, kecuali sedang membaca yang lama
  useLayoutEffect(() => {
    const g = gulir.current;
    if (g && diBawah.current) g.scrollTop = g.scrollHeight;
  }, [pesan, siap, mengetik]);
  // Papan ketik HP terbuka: kotaknya mengecil, pesan terakhir tetap terlihat
  useEffect(() => {
    const g = gulir.current;
    const o = new ResizeObserver(() => {
      if (diBawah.current) g.scrollTop = g.scrollHeight;
    });
    o.observe(g);
    return () => o.disconnect();
  }, []);

  const kirim = async (isi, kunci = crypto.randomUUID(), lokal = null) => {
    diBawah.current = true;
    setGalat("");
    kabariKetik(true);
    setPesan((lama) => [
      ...lama.filter((x) => x.kunci !== kunci),
      { kunci, saya: true, isi, lokal },
    ]);
    const d = await (async () => {
      const berkas = lokal && (await kirimBerkas(lokal, untuk));
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isi, untuk, berkas }),
      });
      return r.json();
    })().catch(() => (lokal ? { galat: "berkas" } : null));
    if (d?.id)
      setPesan((lama) => {
        const tanpa = lama.filter((x) => x.kunci !== kunci);
        const satu = {
          id: d.id,
          saya: true,
          milikku: true,
          isi,
          waktu: d.waktu,
          // Fotonya sudah ada di browser, tidak perlu diunduh lagi
          berkas: d.berkas && { ...d.berkas, url: lokal?.url },
        };
        const jadi = [...tanpa.filter((x) => x.id !== d.id), satu];
        return [
          ...jadi.filter((x) => x.id).sort((a, b) => a.id - b.id),
          ...jadi.filter((x) => !x.id),
        ];
      });
    else {
      setGalat(GALAT[d?.galat] ?? "");
      setPesan((lama) =>
        lama.map((x) => (x.kunci === kunci ? { ...x, gagal: true } : x)),
      );
    }
  };
  const tambahLampiran = async (file) => {
    setGalat("");
    for (const f of file.slice(0, MAKS_LAMPIRAN - lampiran.length))
      try {
        const b = await siapkanLampiran(f);
        setLampiran((lama) => [...lama, b].slice(0, MAKS_LAMPIRAN));
      } catch (e) {
        setGalat(e.message);
      }
    if (file.length + lampiran.length > MAKS_LAMPIRAN)
      setGalat(`Sekali kirim paling banyak ${MAKS_LAMPIRAN}.`);
    if (window.matchMedia("(pointer: fine)").matches) kolom.current?.focus();
  };
  // Pesan sebelumnya diambil sedikit demi sedikit, letak bacanya tetap
  const ambilLama = async () => {
    const pertama = pesan.find((p) => p.id)?.id;
    const q = new URLSearchParams({
      sebelum: pertama,
      tandai: "0",
      ...(untuk && { untuk }),
    });
    const d = await fetch(`/api/chat?${q}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    if (!d) return setGalat("Pesan lama belum bisa dibuka. Coba lagi.");
    const g = gulir.current;
    const sisa = g.scrollHeight - g.scrollTop;
    diBawah.current = false;
    setAdaLama(d.pesan.length >= SEKALI);
    setPesan((lama) => [...d.pesan, ...lama]);
    requestAnimationFrame(() => {
      g.scrollTop = g.scrollHeight - sisa;
    });
  };
  const hapus = async (ids, semua) => {
    setBuka(null);
    setPilih(null);
    const r = await fetch("/api/chat", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, semua, untuk }),
    }).catch(() => null);
    if (!r?.ok) return setGalat("Belum terhapus. Coba lagi.");
    const kena = (x) => x.id && (!ids || ids.includes(x.id));
    setPesan((lama) =>
      semua
        ? lama.map((x) =>
            kena(x) ? { ...x, isi: "", berkas: null, dihapus: true } : x,
          )
        : lama.filter((x) => !kena(x)),
    );
    if (!ids) setAdaLama(false);
  };
  // Admin saja. Tanpa ids berarti semua file di obrolan ini.
  const hapusFile = async (ids) => {
    setBuka(null);
    const r = await fetch("/api/chat", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, untuk, berkas: true }),
    }).catch(() => null);
    if (!r?.ok) return setGalat("Filenya belum terhapus. Coba lagi.");
    setPesan((lama) =>
      lama.map((x) =>
        x.id && (!ids || ids.includes(x.id)) ? tanpaBerkas(x) : x,
      ),
    );
  };
  const serahkan = () => {
    const isi = tulis.trim();
    if (!isi && !lampiran.length) return;
    setTulis("");
    setLampiran([]);
    // Tulisannya menempel di foto atau dokumen pertama
    (async () => {
      if (!lampiran.length) return kirim(isi);
      for (const [i, b] of lampiran.entries())
        await kirim(i ? "" : isi, undefined, b);
    })();
    if (!emoji) kolom.current?.focus();
  };
  // Emoji masuk di letak kursor
  const sisipkan = (e) => {
    const k = kolom.current;
    const [dari, ke] = [k.selectionStart, k.selectionEnd];
    if (tulis.length - (ke - dari) + e.length > MAKS) return;
    k.setRangeText(e, dari, ke, "end");
    setTulis(k.value);
    if (window.matchMedia("(pointer: fine)").matches) k.focus();
  };
  // Di HP papan emoji menggantikan papan ketik, seperti di WhatsApp
  const tekanEmoji = () => {
    if (emoji) kolom.current?.focus();
    else if (window.matchMedia("(pointer: coarse)").matches)
      kolom.current?.blur();
    setEmoji(!emoji);
  };

  const online = orang ? orang.online : admin.some((a) => a.online);
  const adminOnline = admin.filter((a) => a.online).map((a) => a.nama);
  const status = !siap
    ? ""
    : orang
      ? orang.online
        ? "online"
        : orang.terakhir
          ? `terakhir dilihat ${terlihat(orang.terakhir)}`
          : "belum online lagi"
      : adminOnline.length
        ? `${adminOnline.join(" dan ")} online`
        : "sedang tidak online";
  const adaBerkas = pesan.map((p) => p.berkas).filter((b) => b?.jalur);
  const terpilih = pesan.filter((p) => pilih?.includes(p.id));
  const bisaSemua = (daftar) =>
    daftar.length > 0 && daftar.every((p) => p.milikku && !p.dihapus);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden max-lg:-mx-4 max-lg:-mb-3 lg:rounded-2xl lg:shadow-[0_18px_44px_-26px_rgb(78_18_33/0.6)] lg:ring-1 lg:ring-garis">
      <BarChat
        kembali={kembali}
        kontak={{
          nama: orang?.nama ?? "Admin Reka",
          foto: orang ? [orang] : admin.length ? admin : [{ nama: "R" }],
          online,
          status,
        }}
        mengetik={mengetik}
        tambahan={tambahan}
        dipilih={pilih && terpilih.length}
        kosong={!pesan.some((p) => p.id)}
        berkas={adaBerkas.length}
        onUnduh={() => unduhSemua(adaBerkas)}
        onHapusBerkas={
          untuk &&
          (() =>
            setBuka({
              jenis: "file",
              // Sama persis dengan yang ikut terunduh
              pesan: pesan.filter((p) => p.id && p.berkas?.jalur),
            }))
        }
        onInfo={() => setBuka({ jenis: "info" })}
        onPilih={() => setPilih([])}
        onBatal={() => setPilih(null)}
        onHapus={() => setBuka({ jenis: "hapus", pesan: terpilih })}
        onKosongkan={() => setBuka({ jenis: "kosong" })}
      />
      <div
        ref={gulir}
        onScroll={(e) => {
          const g = e.currentTarget;
          diBawah.current = g.scrollHeight - g.scrollTop - g.clientHeight < 80;
        }}
        style={LATAR_CHAT}
        className="relative min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain px-4 py-3 lg:px-14 lg:py-6"
      >
        <ol
          role="log"
          aria-label="Isi chat"
          className="flex min-h-full flex-col justify-end gap-2"
        >
          {siap && !pesan.length && sambutan && (
            <li className="m-auto max-w-[34ch] rounded-3xl bg-white/85 px-6 py-6 text-center">
              {sambutan}
            </li>
          )}
          {siap && adaLama && (
            <li className="self-center">
              <button
                type="button"
                onClick={ambilLama}
                className={`min-h-11 cursor-pointer rounded-full bg-white/90 px-5 text-sm font-semibold hover:bg-white ${FOKUS}`}
              >
                Lihat pesan sebelumnya
              </button>
            </li>
          )}
          {siap &&
            pesan.map((p, i) => {
              const h = hari(p.waktu ?? Date.now());
              const lama = i && hari(pesan[i - 1].waktu ?? Date.now());
              return (
                <Fragment key={p.id ?? p.kunci}>
                  {h !== lama && (
                    <li className="my-2 self-center rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-ceri-tua shadow-[0_1px_2px_rgb(78_18_33/0.15)]">
                      {h}
                    </li>
                  )}
                  <Gelembung
                    p={p}
                    nama={namaPengirim(p, pesan[i - 1], untuk)}
                    dibaca={dibaca}
                    sampai={sampai}
                    dipilih={pilih && pilih.includes(p.id)}
                    onUlang={() => kirim(p.isi, p.kunci, p.lokal)}
                    onMenu={() => setBuka({ jenis: "pesan", pesan: [p] })}
                    onPilih={() =>
                      setPilih((lama) =>
                        lama.includes(p.id)
                          ? lama.filter((x) => x !== p.id)
                          : [...lama, p.id],
                      )
                    }
                    onFoto={(b) => setBuka({ jenis: "foto", b })}
                  />
                </Fragment>
              );
            })}
          {mengetik && (
            <li className="flex items-center self-start rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-redup italic shadow-[0_1px_2px_rgb(78_18_33/0.18)] motion-safe:animate-tampil">
              {mengetik}
              <Titik />
            </li>
          )}
        </ol>
      </div>
      {!pesan.length && cepat.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 bg-[#ece7fb] px-4 pt-3 pb-3">
          {cepat.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => kirim(t)}
              className={`${TAUTAN} bg-white! text-[15px]! hover:bg-ceri! ${FOKUS}`}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <p
        role="status"
        className="bg-ceri-muda px-4 py-2 text-sm font-semibold text-ceri-tua empty:hidden"
      >
        {galat}
      </p>
      <DaftarLampiran
        isi={lampiran}
        onBuang={(b) => setLampiran((l) => l.filter((x) => x !== b))}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          serahkan();
        }}
        className="flex items-end gap-2 bg-white p-2.5 max-lg:pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:p-3"
      >
        <div className="flex min-w-0 flex-1 items-end rounded-3xl bg-kabut has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-tepi">
          <button
            type="button"
            aria-label={emoji ? "Tutup emoji" : "Pilih emoji"}
            aria-expanded={emoji}
            onClick={tekanEmoji}
            className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full text-redup transition-colors hover:text-tinta ${FOKUS}`}
          >
            {emoji ? (
              <Keyboard aria-hidden="true" size={23} />
            ) : (
              <Smile aria-hidden="true" size={24} />
            )}
          </button>
          <textarea
            ref={kolom}
            aria-label="Tulis pesan"
            placeholder="Tulis pesan"
            rows={1}
            maxLength={MAKS}
            value={tulis}
            onChange={(e) => {
              setTulis(e.target.value);
              kabariKetik(!e.target.value.trim());
            }}
            onPaste={(e) => {
              const file = [...e.clipboardData.files];
              if (!file.length) return;
              e.preventDefault();
              tambahLampiran(file);
            }}
            onPointerDown={() => {
              if (window.matchMedia("(pointer: coarse)").matches)
                setEmoji(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setEmoji(false);
              // Laptop: Enter mengirim. HP: Enter membuat baris baru.
              if (
                e.key !== "Enter" ||
                e.shiftKey ||
                e.nativeEvent.isComposing ||
                !window.matchMedia("(pointer: fine)").matches
              )
                return;
              e.preventDefault();
              serahkan();
            }}
            className={`field-sizing-content max-h-32 min-h-12 min-w-0 flex-1 resize-none bg-transparent py-3 leading-6 outline-none placeholder:text-redup`}
          />
          <TombolLampiran onPilih={tambahLampiran} />
        </div>
        <button
          type="submit"
          aria-label="Kirim"
          disabled={!tulis.trim() && !lampiran.length}
          className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-ceri text-white transition-[background-color,scale] hover:bg-ceri-tua active:scale-95 disabled:cursor-default disabled:bg-garis ${FOKUS}`}
        >
          <SendHorizontal aria-hidden="true" size={21} />
        </button>
      </form>
      {emoji && <PilihEmoji onPilih={sisipkan} />}
      {buka?.jenis === "info" && (
        <InfoKontak
          orang={orang}
          admin={admin}
          kontak={kontak}
          wa={wa}
          status={status}
          onTutup={() => setBuka(null)}
        />
      )}
      {buka?.jenis === "foto" && (
        <LihatFoto b={buka.b} onTutup={() => setBuka(null)} />
      )}
      {["pesan", "hapus", "kosong", "file"].includes(buka?.jenis) && (
        <PilihanPesan
          {...buka}
          bisaSemua={bisaSemua(buka.pesan ?? [])}
          onTandai={() => {
            setPilih(buka.pesan.map((p) => p.id));
            setBuka(null);
          }}
          onHapus={(semua) =>
            hapus(buka.pesan?.map((p) => p.id) ?? null, semua)
          }
          onTutup={() => setBuka(null)}
          onUnduh={() => unduhSemua(adaBerkas)}
          onHapusFile={
            untuk && (() => hapusFile(buka.pesan?.map((p) => p.id) ?? null))
          }
        />
      )}
    </div>
  );
}
