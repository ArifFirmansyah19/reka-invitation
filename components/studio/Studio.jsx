"use client";

import {
  Check,
  Eye,
  LayoutTemplate,
  Music2,
  Palette,
  PenLine,
  Puzzle,
  Save,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SESI_HABIS } from "@/components/admin/JagaSesi";
import EditorUndangan, { isiAwal } from "@/components/admin/EditorUndangan";
import { Kolom } from "@/components/admin/Formulir";
import PilihLagu from "@/components/admin/PilihLagu";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { Pengunggah, unggahFoto } from "@/components/admin/unggah";
import Kartu from "@/components/isian/Kartu";
import { FOKUS } from "@/components/landing/gaya";
import { AWAL_COBA, susunCoba } from "@/lib/coba";
import { adaIsinya, ambilDraf, hapusDraf, saring, tulisDraf } from "@/lib/draf";
import { batasFotoTema } from "@/lib/batasFoto";
import { rupiah } from "@/lib/paket";
import { unggahDraf } from "@/lib/unggahDraf";
import { untukSampul } from "@/lib/useDraf";
import DaftarTema from "./DaftarTema";
import Pemesan, { PEMESAN_KOSONG } from "./Pemesan";
import PilihWarna from "./PilihWarna";
import PratinjauHp from "./PratinjauHp";
import SimpanDulu from "./SimpanDulu";

const TAB = [
  { id: "tema", nama: "Tema", Ikon: LayoutTemplate },
  { id: "isi", nama: "Isi data", Ikon: PenLine },
  { id: "susun", nama: "Susun", Ikon: Puzzle },
  { id: "pemesan", nama: "Pemesan", Ikon: User, admin: true },
];
const IKUT = "ikut";
const barisAwal = (u) => ({
  wanita: u?.wanita ?? "",
  pria: u?.pria ?? "",
  tanggal_acara: u?.tanggal_acara ?? "",
  isi: isiAwal(u?.isi ?? {}),
});

// Selama memilih template, bagian yang belum diisi dipinjam dari contoh supaya
// templatenya terlihat utuh. Tidak pernah ikut tersimpan.
function denganContoh(isi) {
  const c = AWAL_COBA.isi;
  const pakai = (ada, nama) => (ada ? isi[nama] : c[nama]);
  return {
    ...isi,
    acara: pakai(
      isi.acara.some((a) => a.nama && a.mulai),
      "acara",
    ),
    tempat: pakai(isi.tempat.nama, "tempat"),
    cerita: pakai(isi.cerita.length, "cerita"),
    kutipan: pakai(isi.kutipan.teks, "kutipan"),
    turut: pakai(isi.turut.length, "turut"),
    busana: pakai(isi.busana.warna.length || isi.busana.catatan, "busana"),
    amplop: pakai(isi.amplop.length, "amplop"),
  };
}

// Satu halaman untuk membuat undangan: datanya diisi sekali, lalu bisa dicoba
// di semua template dengan hasil yang selalu terlihat. undangan kosong berarti
// belum pernah disimpan. simpan: aksi server untuk peran ini.
export default function Studio({
  admin = false,
  undangan,
  tema: daftar,
  paket,
  lagu,
  awalTema,
  awalTab,
  baruTersimpan = false,
  awalLihat = false,
  alamatFoto,
  simpan,
}) {
  const router = useRouter();
  const dasar = admin ? "/admin" : "/user";
  const pesanan = undangan?.pesanan;
  const lunas = Boolean(pesanan?.lunas_pada);
  const [id, setId] = useState(undangan?.id ?? "");
  const [slug, setSlug] = useState(undangan?.slug ?? "");
  const [idTema, setIdTema] = useState(
    daftar.find((t) => t.id === (undangan?.tema_id ?? awalTema))?.id ??
      daftar[0].id,
  );
  const [idLagu, setIdLagu] = useState(
    undangan ? (undangan.lagu_id ?? "") : IKUT,
  );
  const [baris, setBaris] = useState(() => barisAwal(undangan));
  const [pemesan, setPemesan] = useState(() => ({
    ...PEMESAN_KOSONG,
    ...(pesanan && {
      nama: pesanan.nama,
      whatsapp: pesanan.whatsapp && `+${pesanan.whatsapp}`,
      email: pesanan.email,
      catatan: pesanan.catatan,
    }),
  }));
  const [tab, setTab] = useState(
    TAB.some((t) => t.id === awalTab && (admin || !t.admin))
      ? awalTab
      : undangan || awalTema
        ? "isi"
        : "tema",
  );
  const [versi, setVersi] = useState(0);
  const [lihat, setLihat] = useState(awalLihat);
  const [sorot, setSorot] = useState(null);
  const [proses, setProses] = useState("");
  const [kabar, setKabar] = useState(
    baruTersimpan ? { pesan: "Draf tersimpan." } : null,
  );
  const [tampil, setTampil] = useState({});
  const wadah = useRef(null);
  // Tema pertama yang dipilih langsung membuka isian, berikutnya tidak
  const sudahPilih = useRef(Boolean(undangan || awalTema));

  const tema = daftar.find((t) => t.id === idTema);
  const batas = batasFotoTema({ tema: daftar, paket }, idTema, undangan);
  const kelebihan = Math.max(0, baris.isi.foto.galeri.length - batas);
  // Yang sudah lunas membayar selisihnya kalau kelas temanya lebih tinggi
  const selisih =
    !admin && lunas && idTema !== undangan.tema_id
      ? Math.max(0, tema.tarif.normal - pesanan.harga_normal)
      : 0;

  // Ganti-ganti template bebas, asalkan isinya sudah tersimpan
  const kunciIsi = JSON.stringify([baris, idLagu, slug, pemesan]);
  const kunci = `${idTema}${kunciIsi}`;
  const [isiTersimpan, setIsiTersimpan] = useState(kunciIsi);
  const isiBerubah = kunciIsi !== isiTersimpan;
  const [tersimpan, setTersimpan] = useState(kunci);
  const berubah = kunci !== tersimpan;

  // Peringatannya hilang begitu isiannya diperbaiki
  useEffect(() => setKabar((lama) => (lama?.galat ? null : lama)), [kunci]);

  const ubah = useCallback(
    (baru) => setBaris((lama) => ({ ...lama, ...baru })),
    [],
  );
  const unggah = useCallback(async (wadahFoto, file) => {
    const hasil = await unggahFoto(wadahFoto, file);
    setTampil((lama) => ({ ...lama, [hasil.berkas]: hasil.tampil }));
    return hasil;
  }, []);

  /* Draf di perangkat ini, hanya untuk undangan yang belum pernah disimpan */
  const [termuat, setTermuat] = useState(Boolean(undangan));
  useEffect(() => {
    if (undangan) return;
    let batal = false;
    (async () => {
      const d = await ambilDraf();
      const milikStudio = d?.studio === (admin ? "admin" : "pengguna");
      if (batal || !d || (!milikStudio && (admin || d.studio)))
        return setTermuat(true);
      if (!awalTema && daftar.some((t) => t.id === d.idTema)) {
        setIdTema(d.idTema);
        sudahPilih.current = true;
        setTab((lama) => (lama === "tema" ? "isi" : lama));
      }
      if (milikStudio) {
        setBaris({ ...d.baris, isi: isiAwal(d.baris.isi) });
        setIdLagu(d.idLagu ?? IKUT);
        if (d.pemesan) setPemesan(d.pemesan);
        setKabar({ pesan: "Melanjutkan draf terakhirmu." });
        setVersi((n) => n + 1);
        return setTermuat(true);
      }
      const s = saring(d.baris);
      if (!adaIsinya(s)) return setTermuat(true);
      setProses("Memasukkan foto dari halaman Coba");
      const { foto, amplop, gagal } = await unggahDraf(
        { foto: s.foto, amplop: s.isi.amplop },
        batas,
        async (file) => ({ url: (await unggah("undangan", file)).berkas }),
      );
      if (batal) return;
      setBaris({
        wanita: s.wanita,
        pria: s.pria,
        tanggal_acara: s.tanggal,
        isi: isiAwal({ ...s.isi, amplop, foto }),
      });
      if (lagu.some((l) => l.id === d.idLagu)) setIdLagu(d.idLagu);
      setVersi((n) => n + 1);
      setProses("");
      setKabar(
        gagal
          ? { galat: `${gagal} foto belum terunggah. Tambahkan lagi, ya.` }
          : { pesan: "Isianmu dari halaman Coba sudah masuk." },
      );
      setTermuat(true);
    })();
    return () => {
      batal = true;
    };
    // Cukup sekali saat halaman dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (id || !termuat || !berubah) return;
    const jam = setTimeout(
      () =>
        tulisDraf({
          studio: admin ? "admin" : "pengguna",
          idTema,
          idLagu,
          pemesan: admin ? pemesan : undefined,
          baris,
        }),
      600,
    );
    return () => clearTimeout(jam);
  }, [id, termuat, berubah, admin, idTema, idLagu, pemesan, baris]);

  // Belum disimpan: ditanya dulu sebelum menutup, pindah halaman, atau menekan
  // tombol kembali di HP. lanjut: yang dikerjakan setelah tersimpan.
  const [tanya, setTanya] = useState(null);
  const penjaga = useRef(false);
  const kotor = useRef(false);
  const lewat = useRef(false);
  useEffect(() => {
    kotor.current = termuat && berubah;
    if (!kotor.current) return;
    // Satu jejak tambahan, supaya tombol kembali bisa ditahan
    if (!penjaga.current) {
      penjaga.current = true;
      window.history.pushState(null, "", window.location.href);
    }
    const tutup = (e) => !lewat.current && e.preventDefault();
    const pindah = (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.getAttribute("href")[0] === "#")
        return;
      e.preventDefault();
      e.stopPropagation();
      setTanya({ jenis: "keluar", tujuan: a.href });
    };
    // Sesinya habis: isian yang belum disimpan ditahan dulu di halaman ini
    const tahan = (e) => e.preventDefault();
    window.addEventListener(SESI_HABIS, tahan);
    window.addEventListener("beforeunload", tutup);
    document.addEventListener("click", pindah, true);
    return () => {
      window.removeEventListener(SESI_HABIS, tahan);
      window.removeEventListener("beforeunload", tutup);
      document.removeEventListener("click", pindah, true);
    };
  }, [termuat, berubah]);
  useEffect(() => {
    const kembali = () => {
      if (!penjaga.current || lewat.current) return;
      penjaga.current = false;
      if (!kotor.current) return window.history.back();
      penjaga.current = true;
      window.history.pushState(null, "", window.location.href);
      setTanya({ jenis: "keluar", tujuan: null });
    };
    window.addEventListener("popstate", kembali);
    return () => window.removeEventListener("popstate", kembali);
  }, []);
  const pergi = (tujuan) => {
    lewat.current = true;
    if (tujuan) router.push(tujuan);
    else window.history.go(-2);
  };

  const memilih = tab === "tema";
  const bahan = useMemo(() => {
    const alamat = (url) =>
      tampil[url] ?? (/^(\/|blob:)/.test(url) ? url : alamatFoto + url);
    const pakai = (f) => f && { ...f, url: alamat(f.url) };
    const { foto } = baris.isi;
    const dilihat = {
      ...baris,
      isi: {
        ...(memilih ? denganContoh(baris.isi) : baris.isi),
        foto: {
          utama: pakai(foto.utama),
          wanita: pakai(foto.wanita),
          pria: pakai(foto.pria),
          galeri: foto.galeri.slice(0, batas).map(pakai),
        },
      },
    };
    dilihat.isi.amplop = dilihat.isi.amplop.map((a) =>
      a.gambar ? { ...a, gambar: alamat(a.gambar) } : a,
    );
    const nilaiLagu = lagu.find((l) => l.id === idLagu)?.nilai;
    const hasil = susunCoba(dilihat, tema, batas);
    return {
      sampul: untukSampul(dilihat),
      tema: nilaiLagu ? { ...hasil.tema, nilaiLagu } : hasil.tema,
      data: memilih ? hasil.data : { ...hasil.data, ucapan: [] },
    };
  }, [baris, tampil, alamatFoto, tema, batas, memilih, lagu, idLagu]);

  const sorotkan = useCallback(
    (bagian) =>
      setSorot((lama) => ({ id: bagian, kali: (lama?.kali ?? 0) + 1 })),
    [],
  );
  const kalauTersimpan = (jenis, lanjut) => {
    if (isiBerubah) setTanya({ jenis, lanjut });
    else lanjut();
  };
  const bukaTab = (baru) => {
    setTab(baru);
    // Isi tab yang baru dimulai dari atas
    const atas = wadah.current.getBoundingClientRect().top + window.scrollY;
    const batasAtas = atas - (window.innerWidth < 1024 ? 64 : 80);
    if (window.scrollY > batasAtas) window.scrollTo({ top: batasAtas });
  };
  const pindahTab = (baru) =>
    baru === "tema" && tab !== "tema"
      ? kalauTersimpan("tema", () => bukaTab(baru))
      : bukaTab(baru);
  const pilihTema = (baru) => {
    setIdTema(baru);
    setKabar(null);
    if (sudahPilih.current) return;
    sudahPilih.current = true;
    bukaTab("isi");
  };
  const gantiTema = (arah) => {
    const i = daftar.findIndex((t) => t.id === idTema);
    sudahPilih.current = true;
    setKabar(null);
    setIdTema(daftar[(i + arah + daftar.length) % daftar.length].id);
  };

  const geserTema = (arah) => kalauTersimpan("tema", () => gantiTema(arah));

  // Hasilnya true kalau tersimpan. sesudah: { tujuan, lihat, bagian } untuk
  // undangan baru, yang pindah ke alamatnya sendiri setelah tersimpan.
  const kirim = async (sesudah = {}) => {
    const kosong = [
      ["wanita", "nama panggilan mempelai wanita"],
      ["pria", "nama panggilan mempelai pria"],
      ["tanggal_acara", "tanggal acara"],
    ].find(([nama]) => !baris[nama].trim());
    if (kosong) {
      setKabar({ galat: `Isi ${kosong[1]} dulu, ya.` });
      setTab("isi");
      setLihat(false);
      requestAnimationFrame(() =>
        wadah.current
          .querySelector(
            `[name="${kosong[0] === "tanggal_acara" ? "tanggal" : kosong[0]}"]`,
          )
          ?.focus(),
      );
      return false;
    }
    setProses("Menyimpan");
    setKabar(null);
    const kunciKini = kunci;
    const kunciIsiKini = kunciIsi;
    const data = new FormData();
    const isian = {
      id,
      slug,
      // Naik kelas dibayar dulu, jadi temanya belum ikut diganti
      tema_id: selisih ? undangan.tema_id : idTema,
      lagu_id: idLagu,
      wanita: baris.wanita,
      pria: baris.pria,
      tanggal: baris.tanggal_acara,
      isi: JSON.stringify(baris.isi),
      ...(admin && pemesan),
    };
    Object.entries(isian).forEach(([k, v]) => data.set(k, v));
    const hasil = await simpan(data).catch(() => ({
      galat: "Belum tersimpan. Cek internet, lalu coba lagi.",
    }));
    setProses("");
    if (hasil.id) setId(hasil.id);
    if (hasil.slug) setSlug(hasil.slug);
    if (hasil.galat) {
      setKabar({ galat: hasil.galat });
      return false;
    }
    if (undangan) {
      setTersimpan(kunciKini);
      setIsiTersimpan(kunciIsiKini);
      setKabar({
        pesan: selisih
          ? `Isinya tersimpan. Tema ${tema.nama} dipasang setelah naik paket.`
          : "Tersimpan.",
      });
      return true;
    }
    await hapusDraf();
    lewat.current = true;
    if (!("tujuan" in sesudah))
      router.replace(
        `${dasar}/undangan/${hasil.id}/edit?bagian=${sesudah.bagian ?? tab}&baru=1${sesudah.lihat ? "&lihat=1" : ""}`,
      );
    return true;
  };
  const simpanDanLanjut = async () => {
    const { jenis, tujuan, lanjut } = tanya;
    const jadi = await kirim(
      jenis === "keluar"
        ? { tujuan }
        : jenis === "lihat"
          ? { lihat: true }
          : { bagian: "tema" },
    );
    setTanya(null);
    if (!jadi) return;
    if (jenis === "keluar") pergi(tujuan);
    else if (undangan) lanjut();
  };

  // Editor memegang isian lainnya, jadi dimuat ulang supaya warnanya ikut
  const gantiWarna = (warna) => {
    setBaris((lama) => ({ ...lama, isi: { ...lama.isi, warna } }));
    setVersi((n) => n + 1);
  };
  const kartuWarna = (
    <Kartu
      judul="Warna tema"
      ket="Pilih satu, warna lainnya menyesuaikan sendiri."
      Ikon={Palette}
    >
      <PilihWarna tema={tema} dipilih={baris.isi.warna} onPilih={gantiWarna} />
    </Kartu>
  );
  const status = proses
    ? `${proses}…`
    : (kabar?.galat ??
      (berubah ? (id ? "Belum disimpan" : "") : (kabar?.pesan ?? "")));
  const TombolSimpan = ({ className }) => (
    <button
      type="button"
      onClick={() => kirim()}
      disabled={Boolean(proses) || (Boolean(undangan) && !berubah)}
      className={`${gayaTombol("utama")} ${className}`}
    >
      <Save aria-hidden="true" size={19} />
      {undangan && !["draf", "menunggu"].includes(undangan.status)
        ? "Simpan"
        : "Simpan draf"}
    </button>
  );
  const nama =
    baris.wanita.trim() || baris.pria.trim()
      ? [baris.wanita.trim() || "…", baris.pria.trim() || "…"].join(" & ")
      : "Undangan baru";

  return (
    <Pengunggah.Provider value={unggah}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 max-lg:mb-2 lg:mb-5">
        <h1 className="text-2xl leading-tight font-bold tracking-[-0.03em] wrap-anywhere lg:text-4xl">
          {nama}
        </h1>
        {!undangan && !admin && (
          <Link
            href={`/user/buat?cara=admin&tema=${idTema}`}
            className={`inline-flex min-h-11 items-center font-semibold text-ceri ${FOKUS}`}
          >
            Mau dibuatkan admin saja?
          </Link>
        )}
      </div>
      <div ref={wadah}>
        <div className="sticky top-16 z-15 -mx-4 mb-5 flex items-center gap-3 bg-kabut px-4 py-2 max-lg:top-[calc(4rem+env(safe-area-inset-top))] md:-mx-8 md:px-8 lg:mx-0 lg:border-b lg:border-garis lg:bg-white lg:px-0 lg:py-3">
          <div
            role="tablist"
            aria-label="Bagian pembuatan"
            className="flex flex-1 gap-1 rounded-xl bg-tinta/7 p-1 lg:max-w-max"
          >
            {TAB.filter((t) => admin || !t.admin).map(
              ({ id: idTab, nama: judul, Ikon }) => (
                <button
                  key={idTab}
                  type="button"
                  role="tab"
                  aria-selected={tab === idTab}
                  onClick={() => pindahTab(idTab)}
                  className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-1.5 text-[15px] font-bold whitespace-nowrap transition-colors lg:px-4 lg:text-base ${tab === idTab ? "bg-tinta text-white" : "hover:bg-white/70"} ${FOKUS}`}
                >
                  <Ikon
                    aria-hidden="true"
                    size={18}
                    className="shrink-0 max-sm:hidden"
                  />
                  {judul}
                </button>
              ),
            )}
          </div>
          <p
            role="status"
            className={`ml-auto max-w-72 text-right text-sm leading-snug font-semibold max-lg:hidden ${kabar?.galat && !proses ? "text-ceri" : "text-redup"}`}
          >
            {status}
          </p>
          <TombolSimpan className="shrink-0 max-lg:hidden!" />
          {undangan && (
            <Link
              href={`${dasar}/undangan/${id}`}
              className={`shrink-0 max-lg:hidden! ${gayaTombol("garis")}`}
            >
              <Check aria-hidden="true" size={19} />
              Selesai
            </Link>
          )}
        </div>

        <div className="grid items-start gap-x-10 lg:grid-cols-[minmax(0,1fr)_302px] xl:gap-x-12">
          <div
            className="min-w-0"
            // Pratinjaunya ikut ke bagian yang sedang diisi
            onFocusCapture={(e) => {
              const bagian =
                tab === "isi" &&
                e.target.closest("[data-sorot]")?.dataset.sorot;
              if (bagian && bagian !== sorot?.id) sorotkan(bagian);
            }}
          >
            {kelebihan > 0 && (
              <p className="mb-5 rounded-xl bg-kuning-muda p-4 font-semibold text-kuning-tua">
                Paket {tema.tarif.kelas.nama} memuat {batas} foto galeri.
                Kurangi {kelebihan} foto dulu kalau mau memakai tema ini.
              </p>
            )}
            {selisih > 0 && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-kuning-muda p-4 text-kuning-tua">
                <p className="min-w-0 flex-1 basis-56 font-semibold">
                  {tema.nama} ada di paket {tema.tarif.kelas.nama}. Tinggal
                  tambah {rupiah(selisih)} untuk memakainya.
                </p>
                <Link
                  href={`/pratinjau/${id}?tema=${idTema}`}
                  className={gayaTombol("garis")}
                >
                  Naik paket
                </Link>
              </div>
            )}
            {memilih && (undangan || awalTema || baris.wanita) && (
              <div className="mb-5">{kartuWarna}</div>
            )}
            {memilih && (
              <DaftarTema
                tema={daftar}
                dipilih={idTema}
                pasangan={bahan.sampul}
                onPilih={pilihTema}
                warna={baris.isi.warna}
              />
            )}
            <div hidden={!["isi", "susun"].includes(tab)}>
              {tab === "isi" && (
                <div className="mb-4 grid gap-4 lg:mb-5 lg:gap-5">
                  {kartuWarna}
                  <Kartu
                    judul={id ? "Lagu dan alamat" : "Lagu"}
                    ket="Bisa didengarkan dulu sebelum dipilih."
                    Ikon={Music2}
                  >
                    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                      <div className="flex min-w-0 flex-col gap-1.5">
                        <span className="font-semibold">Lagu undangan</span>
                        <PilihLagu
                          lagu={lagu}
                          value={idLagu}
                          onChange={setIdLagu}
                          ikut={undangan ? undefined : IKUT}
                          bawaan={tema.nilaiLagu}
                        />
                      </div>
                      {id && (
                        <Kolom
                          label="Alamat undangan"
                          ket="Jangan diubah setelah dibagikan."
                        >
                          <input
                            maxLength={60}
                            autoCapitalize="none"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            placeholder="Contoh: naya-raka"
                            className={KOLOM}
                          />
                        </Kolom>
                      )}
                    </div>
                  </Kartu>
                </div>
              )}
              {termuat && (
                <EditorUndangan
                  key={versi}
                  undangan={baris}
                  batasFoto={batas}
                  alamatFoto={alamatFoto}
                  onCoba={ubah}
                  mode={tab === "susun" ? "susun" : "isi"}
                  desain={tema}
                  onSorot={sorotkan}
                  onLihat={() => kalauTersimpan("lihat", () => setLihat(true))}
                />
              )}
            </div>
            {tab === "pemesan" && (
              <Pemesan
                isi={pemesan}
                onUbah={setPemesan}
                tema={tema}
                pesanan={pesanan}
              />
            )}
          </div>
          <PratinjauHp
            bahan={bahan}
            asli={tema}
            langsung={!memilih}
            sorot={memilih ? null : sorot}
            terbuka={lihat}
            catatan={
              memilih
                ? "Bagian yang belum kamu isi memakai contoh."
                : !baris.isi.foto.utama
                  ? "Fotonya masih contoh. Unggah foto utama dulu."
                  : ""
            }
            onTutup={() => setLihat(false)}
            onGeser={geserTema}
            warna={baris.isi.warna}
            onWarna={gantiWarna}
          />
        </div>
      </div>

      {/* HP: dua tombol utama selalu terjangkau di bawah layar */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-white px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-1px_12px_rgb(31_27_29/0.08)] lg:hidden">
        <p
          role="status"
          className={`mb-2 text-center text-sm leading-snug font-semibold empty:hidden ${kabar?.galat && !proses ? "text-ceri" : "text-redup"}`}
        >
          {status}
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => kalauTersimpan("lihat", () => setLihat(true))}
            className={`px-2! ${gayaTombol("garis")}`}
          >
            <Eye aria-hidden="true" size={20} />
            Lihat hasil
          </button>
          <TombolSimpan className="px-2!" />
        </div>
      </div>
      {tanya && (
        <SimpanDulu
          jenis={tanya.jenis}
          proses={Boolean(proses)}
          onSimpan={simpanDanLanjut}
          onBiarkan={() => pergi(tanya.tujuan)}
          onTutup={() => setTanya(null)}
        />
      )}
    </Pengunggah.Provider>
  );
}
