"use client";

import {
  BookHeart,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Image as ImageIcon,
  Images,
  LayoutTemplate,
  Palette,
  Pencil,
  Plus,
  Quote,
  Radio,
  Trash2,
  TriangleAlert,
  UserRound,
  Users,
} from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import Acara from "@/components/isian/Acara";
import { warnai } from "@/lib/palet";
import { tanpaPengganti } from "@/lib/kosong";
import { saranWarna } from "@/lib/saranWarna";
import FotoSunting, { Penyunting } from "@/components/foto/FotoSunting";
import { FOKUS } from "@/components/landing/gaya";
import Busana from "@/components/isian/Busana";
import { masihContoh } from "@/lib/coba";
import { CONTOH } from "@/lib/contoh";
import Kartu, { KOTAK } from "@/components/isian/Kartu";
import Kutipan from "@/components/isian/Kutipan";
import Orang from "@/components/isian/Orang";
import Penutup from "@/components/isian/Penutup";
import PilihTema from "@/components/isian/PilihTema";
import Siaran from "@/components/isian/Siaran";
import Turut from "@/components/isian/Turut";
import { ambilUntukPesanan, hapusDraf, saring, tulisDraf } from "@/lib/draf";
import {
  aturTampil,
  bagianTerisi,
  dinyalakan,
  disembunyikan,
  kutipanBawaan,
  rapikanSusun,
  urutanBagian,
} from "@/lib/susun";
import { acaraSiap } from "@/lib/isian";
import { daftarSiaran } from "@/lib/siaran";
import { unggahDraf } from "@/lib/unggahDraf";
import EditorAmplop from "./EditorAmplop";
import { FormAksi, Kolom } from "./Formulir";
import ModeSusun from "./ModeSusun";
import PilihLagu from "./PilihLagu";
import { KOLOM, gayaTombol } from "./gaya";
import { Pengunggah } from "./unggah";

const CERITA_KOSONG = { waktu: "", judul: "", isi: "" };
const TOMBOL_FOTO = `max-sm:size-9! ${gayaTombol("ikon")}`;

function useUnggahFoto() {
  const unggah = useContext(Pengunggah);
  return async (file) => {
    const { berkas, tampil } = await unggah("undangan", file);
    return { foto: { url: berkas, y: 30 }, tampil };
  };
}

// Halaman coba: tidak ada yang disimpan, perubahannya langsung ke pratinjau
function FormCoba({ onCoba, className, children }) {
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      // Harus onChange. Kotak pilihan mengirim "input" dulu baru "change", jadi
      // dengan onInput halamannya sempat digambar ulang dan pilihannya kembali
      // ke yang lama sebelum tersimpan.
      onChange={(e) => {
        const isi = new FormData(e.currentTarget);
        onCoba({
          wanita: isi.get("wanita"),
          pria: isi.get("pria"),
          tanggal_acara: isi.get("tanggal"),
        });
      }}
      className={className}
    >
      {children}
    </form>
  );
}

export function KotakFoto({ label, foto, alamat, onGanti, onKabar }) {
  const unggahFotoUndangan = useUnggahFoto();
  const [proses, setProses] = useState(false);
  return (
    <div>
      <p className="mb-1.5 font-semibold">{label}</p>
      <div
        role="img"
        aria-label={foto ? label : `${label} belum ada`}
        className="grid aspect-3/4 place-items-center rounded border border-garis bg-kabut p-3 text-center text-sm text-redup"
        style={
          foto && {
            background: `url("${alamat(foto.url)}") 50% ${foto.y}% / cover`,
          }
        }
      >
        {!foto && (proses ? "Mengunggah" : "Belum ada foto")}
      </div>
      {foto && (
        <label className="mt-1 block text-sm">
          Geser naik turun
          <input
            type="range"
            min={0}
            max={100}
            value={foto.y}
            onChange={(e) => onGanti({ ...foto, y: Number(e.target.value) })}
            className="h-9 w-full accent-ceri"
          />
        </label>
      )}
      <div className="mt-2.5 flex flex-wrap gap-2">
        <label className={`${gayaTombol("teks")} focus-within:outline-3`}>
          {proses ? "Mengunggah" : foto ? "Ganti" : "Unggah"}
          <input
            type="file"
            accept="image/*"
            disabled={proses}
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files[0];
              e.target.value = "";
              if (!file) return;
              setProses(true);
              onKabar("");
              try {
                const hasil = await unggahFotoUndangan(file);
                onGanti(hasil.foto, hasil.tampil);
              } catch (galat) {
                onKabar(galat.message);
              }
              setProses(false);
            }}
          />
        </label>
        {foto && (
          <button
            type="button"
            onClick={() => onGanti(null)}
            aria-label={`Hapus ${label}`}
            className={gayaTombol("teks")}
          >
            Hapus
          </button>
        )}
      </div>
    </div>
  );
}

// Bentuk isian yang lengkap dari isi undangan yang tersimpan
export const isiAwal = (awal) => ({
  wanita: awal.wanita ?? {},
  pria: awal.pria ?? {},
  warna: awal.warna ?? "",
  zona: awal.zona ?? "WIB",
  acara: awal.acara?.length
    ? awal.acara
    : [
        { nama: "Akad", mulai: "", selesai: "" },
        { nama: "Resepsi", mulai: "", selesai: "" },
      ],
  tempat: awal.tempat ?? {},
  cerita: awal.cerita ?? [],
  // Undangan lama menyimpan satu rekening saja
  amplop: Array.isArray(awal.amplop)
    ? awal.amplop
    : awal.amplop?.nomor
      ? [{ jenis: "nomor", ...awal.amplop }]
      : [],
  kutipan: awal.kutipan ?? {},
  turut: awal.turut ?? [],
  busana: { warna: [], ...awal.busana },
  siaran: daftarSiaran(awal.siaran),
  susun: rapikanSusun(awal.susun),
  foto: { galeri: [], ...awal.foto },
});

// pakaiDraf: undangan yang masih kosong diisi dari draf halaman coba.
// untukAdmin: datanya dikirim ke admin, bukan disusun sendiri. tambahan: kartu
// lain yang ditaruh paling bawah, sebelum tombol kirim.
// mode "susun" menampilkan keping urutan bagian, dengan desain berisi temanya.
// onSorot(id) dipanggil saat satu bagian disentuh, onLihat membuka pratinjau.
// onCoba diisi halaman coba dan Studio, yang menyimpannya sendiri. Bagian tema dan alamat undangan tidak ditampilkan.
export default function EditorUndangan({
  aksi,
  undangan: tersimpan,
  tema,
  lagu,
  batasFoto: batasAwal,
  alamatFoto,
  onCoba,
  pakaiDraf,
  untukAdmin = false,
  tambahan,
  onBerhasil,
  desain,
  mode = "isi",
  onSorot,
  onLihat,
}) {
  const namaTombol = untukAdmin ? "Kirim ke admin" : "Simpan undangan";
  const unggahFotoUndangan = useUnggahFoto();
  const undangan = tanpaPengganti(tersimpan);
  const awal = undangan.isi;
  const [isi, setIsi] = useState(() => isiAwal(awal));
  const [idTema, setIdTema] = useState(undangan.tema_id);
  // Jumlah foto galeri mengikuti kelas temanya. Undangan yang temanya belum
  // diganti memakai batas pesanannya.
  const kelasTema = tema?.find?.((t) => t.id === idTema)?.tarif?.kelas;
  const batasFoto =
    onCoba || (batasAwal && idTema === undangan.tema_id)
      ? batasAwal
      : (kelasTema?.batas_foto ?? batasAwal ?? 10);
  // Foto yang baru diunggah ditampilkan dari memori browser
  const [tampil, setTampil] = useState({});
  const [kabar, setKabar] = useState("");
  const [mengunggah, setMengunggah] = useState(false);

  useEffect(() => onCoba?.({ isi }), [onCoba, isi]);

  const [dariDraf, setDariDraf] = useState("");
  const [laguDraf, setLaguDraf] = useState(null);
  const sudahDraf = useRef(false);
  useEffect(() => {
    if (!pakaiDraf || sudahDraf.current) return;
    if (acaraSiap(awal.acara).length || awal.foto?.utama || awal.tempat?.nama)
      return;
    sudahDraf.current = true;
    ambilUntukPesanan().then(async (d) => {
      if (!d) return;
      const { isi: isian, foto } = saring(d.baris);
      setLaguDraf(lagu.find((l) => l.id === d.idLagu)?.id ?? null);
      // Gambar QRIS dan foto diunggah dulu, yang lain langsung masuk
      const { amplop = [], ...langsung } = isian;
      setIsi((lama) => ({ ...lama, ...langsung }));
      setMengunggah(true);
      setDariDraf("Memasukkan isian dan fotomu dari halaman Coba isi.");
      const {
        foto: jadi,
        amplop: hadiah,
        gagal,
      } = await unggahDraf({ foto, amplop }, batasFoto, async (file) => {
        const { foto: f, tampil: url } = await unggahFotoUndangan(file);
        setTampil((lama) => ({ ...lama, [f.url]: url }));
        return f;
      });
      setIsi((lama) => ({
        ...lama,
        foto: jadi,
        ...(hadiah.length && { amplop: hadiah }),
      }));
      if (!gagal)
        await tulisDraf({
          ...d,
          baris: { ...d.baris, isi: { ...d.baris.isi, foto: jadi } },
        });
      setMengunggah(false);
      setDariDraf(
        gagal
          ? `Isian dari Coba isi sudah masuk, tapi ${gagal} foto belum terunggah. Tambahkan lagi, lalu tekan ${namaTombol}.`
          : `Isian dari Coba isi sudah masuk. Periksa dulu, lalu tekan ${namaTombol} di bawah.`,
      );
    });
    // Cukup sekali saat halaman dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ubah = (bagian, nilai) =>
    setIsi((lama) => ({ ...lama, [bagian]: nilai }));
  const ubahBaris = (bagian, i, baru) =>
    setIsi((lama) => ({
      ...lama,
      [bagian]: lama[bagian].map((x, n) => (n === i ? { ...x, ...baru } : x)),
    }));
  const buang = (bagian, i) =>
    setIsi((lama) => ({
      ...lama,
      [bagian]: lama[bagian].filter((_, n) => n !== i),
    }));
  const ubahFoto = (slot) => (foto, baru) => {
    if (baru) setTampil((lama) => ({ ...lama, ...baru }));
    setIsi((lama) => ({ ...lama, foto: { ...lama.foto, [slot]: foto } }));
  };
  const alamat = (url) =>
    tampil[url] ?? (url.startsWith("/") ? url : alamatFoto + url);
  const sisaGaleri = batasFoto - isi.foto.galeri.length;

  const geserGaleri = (i, arah) =>
    setIsi((lama) => {
      const galeri = [...lama.foto.galeri];
      [galeri[i], galeri[i + arah]] = [galeri[i + arah], galeri[i]];
      return { ...lama, foto: { ...lama.foto, galeri } };
    });

  const [lebih, setLebih] = useState("");
  // Nomor foto galeri yang sedang disunting
  const [suntingKe, setSuntingKe] = useState(null);
  const tambahGaleri = async (e) => {
    const file = [...e.target.files];
    e.target.value = "";
    if (!file.length) return;
    setLebih("");
    // Kelebihan satu saja, tidak ada yang dimasukkan. Lebih jelas daripada
    // sebagian masuk tanpa tahu yang mana.
    if (file.length > sisaGaleri) {
      setKabar("");
      setLebih(
        `Kamu memilih ${file.length} foto, padahal tinggal bisa ${sisaGaleri} lagi. Belum ada yang ditambahkan. Pilih ulang, paling banyak ${sisaGaleri} foto.`,
      );
      return;
    }
    setMengunggah(true);
    setKabar("Menyiapkan foto galeri.");
    let pesan = onCoba
      ? "Foto siap."
      : `Foto siap. Jangan lupa tekan ${namaTombol}.`;
    for (const f of file) {
      try {
        const { foto, tampil: url } = await unggahFotoUndangan(f);
        setTampil((lama) => ({ ...lama, [foto.url]: url }));
        setIsi((lama) => ({
          ...lama,
          foto: { ...lama.foto, galeri: [...lama.foto.galeri, foto] },
        }));
      } catch (galat) {
        pesan = galat.message;
      }
    }
    setKabar(pesan);
    setMengunggah(false);
    // Pratinjaunya langsung pindah ke galeri
    onSorot?.("galeri");
  };

  const temaKini = desain ?? tema?.find?.((t) => t.id === idTema);
  const berwarna = temaKini?.gelap && warnai(temaKini, isi.warna);
  const warnaTema = berwarna && [berwarna.gelap, berwarna.aksen];

  // Bagian yang boleh tidak dipakai. Dimatikan berarti disembunyikan dari
  // undangan, isiannya tetap ada kalau nanti dinyalakan lagi.
  const susunan = (desain ?? temaKini)?.susunan;
  const berisi = bagianTerisi(isi, susunan);
  const contoh = masihContoh(isi, susunan);
  const dipakai = (id) =>
    !disembunyikan(isi.susun, id) && (berisi[id] || dinyalakan(isi.susun, id));
  const pakaiBagian = (id, nyala) => {
    ubah("susun", aturTampil(isi.susun, id, nyala));
    if (!nyala) return;
    if (id === "cerita" && !isi.cerita.length) ubah("cerita", [CERITA_KOSONG]);
    // Langsung dipilihkan yang cocok dengan temanya, nanti boleh diganti
    if (id === "busana" && !berisi.busana && warnaTema)
      ubah("busana", { ...isi.busana, warna: saranWarna(warnaTema)[0].warna });
    onSorot?.(id);
  };
  const pilihan = {
    kutipan: {
      judul: "Kutipan atau ayat",
      ket: "Tinggal pilih, atau tulis sendiri.",
      Ikon: Quote,
      isi: (
        <Kutipan
          isi={isi.kutipan}
          bawaan={kutipanBawaan(susunan)}
          onUbah={(k) => ubah("kutipan", k)}
        />
      ),
    },
    cerita: {
      judul: "Cerita berdua",
      ket: "Awal kenal, lamaran, atau momen lain.",
      Ikon: BookHeart,
      isi: (
        <>
          <ol className="grid gap-4">
            {isi.cerita.map((c, i) => (
              <li
                key={i}
                className={`grid gap-x-4 gap-y-3 sm:grid-cols-[150px_1fr] ${KOTAK}`}
              >
                <Kolom label="Waktu">
                  <input
                    maxLength={20}
                    value={c.waktu}
                    placeholder="Contoh: 2022"
                    onChange={(e) =>
                      ubahBaris("cerita", i, { waktu: e.target.value })
                    }
                    className={KOLOM}
                  />
                </Kolom>
                <Kolom label="Judul">
                  <input
                    maxLength={80}
                    value={c.judul}
                    placeholder="Contoh: Pertama bertemu"
                    onChange={(e) =>
                      ubahBaris("cerita", i, { judul: e.target.value })
                    }
                    className={KOLOM}
                  />
                </Kolom>
                <Kolom label="Ceritanya" className="sm:col-span-2">
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={c.isi}
                    placeholder="Contoh: Kami satu kantor. Awalnya hanya pulang searah, lama-lama saling menunggu."
                    onChange={(e) =>
                      ubahBaris("cerita", i, { isi: e.target.value })
                    }
                    className={KOLOM}
                  />
                </Kolom>
                <button
                  type="button"
                  onClick={() => buang("cerita", i)}
                  className={`${gayaTombol("teks")} justify-self-start sm:col-span-2`}
                >
                  Hapus cerita ini
                </button>
              </li>
            ))}
          </ol>
          {isi.cerita.length < 8 && (
            <button
              type="button"
              onClick={() => ubah("cerita", [...isi.cerita, CERITA_KOSONG])}
              className={`mt-4 max-sm:w-full ${gayaTombol("garis")}`}
            >
              <Plus aria-hidden="true" size={19} />
              Tambah cerita
            </button>
          )}
        </>
      ),
    },
    turut: {
      judul: "Turut mengundang",
      ket: "Keluarga atau kerabat yang ikut mengundang.",
      Ikon: Users,
      isi: <Turut daftar={isi.turut} onUbah={(t) => ubah("turut", t)} />,
    },
    busana: {
      judul: "Warna busana",
      ket: "Warna baju yang disarankan untuk tamu.",
      Ikon: Palette,
      isi: (
        <Busana
          isi={isi.busana}
          warnaTema={warnaTema}
          onUbah={(b) => ubah("busana", b)}
        />
      ),
    },
    siaran: {
      judul: "Siaran langsung",
      ket: "Untuk tamu yang belum bisa datang.",
      Ikon: Radio,
      isi: <Siaran daftar={isi.siaran} onUbah={(x) => ubah("siaran", x)} />,
    },
    hadiah: {
      judul: "Amplop digital",
      ket: "Rekening, dompet digital, atau QRIS.",
      Ikon: Gift,
      isi: (
        <EditorAmplop
          daftar={isi.amplop}
          alamat={alamat}
          onUbah={(buat) =>
            setIsi((lama) => ({ ...lama, amplop: buat(lama.amplop) }))
          }
          onTampil={(berkas, url) =>
            setTampil((lama) => ({ ...lama, [berkas]: url }))
          }
        />
      ),
    },
  };

  const urut = urutanBagian(susunan, isi.susun);
  const menyatu = ["kutipan", "cerita"].filter((id) => !urut.includes(id));

  const Bungkus = onCoba ? FormCoba : FormAksi;
  return (
    <Bungkus
      {...(onCoba
        ? { onCoba }
        : {
            aksi,
            tombol: namaTombol,
            samping: untukAdmin ? ["simpan", "Simpan dulu"] : undefined,
            catatan: untukAdmin && (
              <ul className="mt-4 grid gap-1 text-redup">
                <li>
                  <strong className="text-tinta">Simpan dulu</strong> kalau
                  belum selesai. Admin belum mengerjakannya.
                </li>
                <li>
                  <strong className="text-tinta">Kirim ke admin</strong> kalau
                  sudah lengkap. WhatsApp admin langsung terbuka.
                </li>
              </ul>
            ),
            terkunci: mengunggah,
            onBerhasil: (hasil) => {
              onBerhasil?.(hasil);
              if (!dariDraf) return;
              hapusDraf();
              setDariDraf("");
            },
            siapkan: (data) => data.set("isi", JSON.stringify(isi)),
          })}
      className="max-w-3xl"
    >
      {mode === "susun" && (
        <ModeSusun
          isi={isi}
          tema={desain}
          onUbah={(susun) => ubah("susun", susun)}
          onSorot={onSorot}
          onLihat={onLihat}
        />
      )}
      {/* Tetap terpasang di Mode Susun supaya isiannya tidak hilang */}
      <div hidden={mode === "susun"}>
        {!onCoba && (
          <>
            <input type="hidden" name="id" value={undangan.id} />
            <p
              role="status"
              className="mb-5 rounded-xl bg-hijau-muda p-4 font-semibold text-hijau-tua empty:hidden"
            >
              {dariDraf}
            </p>
          </>
        )}
        <div className="grid grid-cols-1 gap-4 lg:gap-5">
          {!onCoba && (
            <Kartu judul="Tampilan" Ikon={LayoutTemplate}>
              <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <PilihTema
                  tema={tema}
                  dipilih={idTema}
                  warna={isi.warna}
                  pasangan={{
                    wanita: undangan.wanita || CONTOH.wanita.panggilan,
                    pria: undangan.pria || CONTOH.pria.panggilan,
                    tanggal: undangan.tanggal_acara || CONTOH.tanggal,
                    foto: isi.foto.utama
                      ? [
                          {
                            url: alamat(isi.foto.utama.url),
                            posisi: `50% ${isi.foto.utama.y}%`,
                          },
                        ]
                      : [],
                  }}
                  onPilih={setIdTema}
                />
                <Kolom label="Lagu">
                  <PilihLagu
                    lagu={lagu}
                    name="lagu_id"
                    key={laguDraf}
                    defaultValue={laguDraf ?? undangan.lagu_id ?? ""}
                  />
                </Kolom>
                <input type="hidden" name="slug" value={undangan.slug} />
              </div>
            </Kartu>
          )}
          <Kartu
            id="foto"
            judul="Foto sampul"
            ket="Layar pertama yang dilihat tamu. Wajib ada sebelum tayang."
            Ikon={ImageIcon}
          >
            <FotoSunting
              label="Foto sampul"
              ket="Pilih foto berdua yang paling kamu suka."
              foto={isi.foto.utama}
              alamat={alamat}
              kertas="9:16"
              onGanti={ubahFoto("utama")}
            />
          </Kartu>
          {["wanita", "pria"].map((siapa) => (
            <Kartu
              key={siapa}
              id={siapa === "wanita" ? "mempelai" : undefined}
              sorot="mempelai"
              judul={`Mempelai ${siapa}`}
              Ikon={UserRound}
            >
              <div className={`mb-5 ${KOTAK}`}>
                <FotoSunting
                  label={`Foto mempelai ${siapa}`}
                  foto={isi.foto[siapa]}
                  alamat={alamat}
                  kertas="3:4"
                  onGanti={ubahFoto(siapa)}
                />
              </div>
              <Orang
                siapa={siapa}
                panggilan={undangan[siapa]}
                isi={isi[siapa]}
                onUbah={(o) => ubah(siapa, o)}
              />
            </Kartu>
          ))}
          <Kartu
            id="acara"
            sorot="acara"
            judul="Acara"
            ket="Satu kotak untuk satu acara."
            Ikon={CalendarDays}
          >
            <Acara tanggal={undangan.tanggal_acara} isi={isi} setIsi={setIsi} />
          </Kartu>
          <Kartu
            id="galeri"
            sorot="galeri"
            judul="Galeri"
            ket={
              !onCoba && temaKini?.nama
                ? `Tema ${temaKini.nama} memuat ${batasFoto} foto.`
                : "Foto lain untuk album di undangan."
            }
            Ikon={Images}
          >
            <div>
              <p className="mb-3 flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold">
                  {isi.foto.galeri.length} dari {batasFoto} foto
                </span>
                <span className="text-sm text-redup">
                  {sisaGaleri > 0
                    ? `Masih bisa tambah ${sisaGaleri}.`
                    : sisaGaleri === 0
                      ? "Sudah penuh. Hapus salah satu kalau mau mengganti."
                      : ""}
                </span>
              </p>
              {(lebih || sisaGaleri < 0) && (
                <p
                  role="alert"
                  className="mb-3 flex items-start gap-2.5 rounded-xl bg-kuning-muda p-4 font-semibold text-kuning-tua"
                >
                  <TriangleAlert
                    aria-hidden="true"
                    size={20}
                    className="mt-0.5 shrink-0"
                  />
                  {lebih ||
                    `Kelebihan ${-sisaGaleri} foto untuk tema ini. Hapus ${-sisaGaleri} foto, atau pilih tema yang memuat lebih banyak.`}
                </p>
              )}
              {isi.foto.galeri.length > 0 && (
                <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {isi.foto.galeri.map((f, i) => (
                    <li key={f.url}>
                      <button
                        type="button"
                        onClick={() => setSuntingKe(i)}
                        aria-label={`Edit foto galeri ${i + 1}`}
                        className={`relative block aspect-3/4 w-full cursor-pointer rounded-lg ${FOKUS}`}
                        style={{
                          background: `url("${alamat(f.url)}") 50% ${f.y}% / cover`,
                        }}
                      >
                        <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded-full bg-tinta/80 px-2.5 py-1 text-sm font-semibold text-white">
                          <Pencil aria-hidden="true" size={13} />
                          Edit
                        </span>
                      </button>
                      <div className="mt-1 flex justify-between">
                        <button
                          type="button"
                          disabled={i === 0}
                          onClick={() => geserGaleri(i, -1)}
                          aria-label={`Majukan foto galeri ${i + 1}`}
                          className={TOMBOL_FOTO}
                        >
                          <ChevronLeft aria-hidden="true" size={19} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLebih("");
                            setKabar("");
                            ubah("foto", {
                              ...isi.foto,
                              galeri: isi.foto.galeri.filter((_, n) => n !== i),
                            });
                          }}
                          aria-label={`Hapus foto galeri ${i + 1}`}
                          className={TOMBOL_FOTO}
                        >
                          <Trash2 aria-hidden="true" size={17} />
                        </button>
                        <button
                          type="button"
                          disabled={i === isi.foto.galeri.length - 1}
                          onClick={() => geserGaleri(i, 1)}
                          aria-label={`Mundurkan foto galeri ${i + 1}`}
                          className={TOMBOL_FOTO}
                        >
                          <ChevronRight aria-hidden="true" size={19} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {sisaGaleri > 0 && (
                <label
                  className={`${gayaTombol("garis")} focus-within:outline-3 ${mengunggah ? "opacity-60" : ""}`}
                >
                  Tambah foto galeri
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={mengunggah}
                    onChange={tambahGaleri}
                    className="sr-only"
                  />
                </label>
              )}
              <p role="status" className="mt-3 font-semibold empty:hidden">
                {kabar}
              </p>
              {isi.foto.galeri[suntingKe] && (
                <Penyunting
                  judul={`Foto galeri ${suntingKe + 1}`}
                  foto={isi.foto.galeri[suntingKe]}
                  alamat={alamat}
                  kertas="3:4"
                  onGanti={(foto, baru) => {
                    setTampil((lama) => ({ ...lama, ...baru }));
                    setIsi((lama) => ({
                      ...lama,
                      foto: {
                        ...lama.foto,
                        galeri: lama.foto.galeri.map((f, n) =>
                          n === suntingKe ? foto : f,
                        ),
                      },
                    }));
                  }}
                  onTutup={() => setSuntingKe(null)}
                />
              )}
            </div>
          </Kartu>
          {/* Yang menyatu dengan pembuka temanya ditaruh paling atas */}
          {[...new Set([...menyatu, ...urut])]
            .filter((id) => pilihan[id])
            .map((id) => {
              const { isi: badan, ...kartu } = pilihan[id];
              return (
                <Kartu
                  key={id}
                  sorot={id}
                  {...kartu}
                  pakai={dipakai(id)}
                  onPakai={(nyala) => pakaiBagian(id, nyala)}
                >
                  {contoh.includes(id) && !untukAdmin && (
                    <p className="mb-4 rounded-xl bg-kabut px-4 py-3 text-redup">
                      Di pratinjau masih contoh. Tamu baru melihat bagian ini
                      setelah kamu isi.
                    </p>
                  )}
                  {badan}
                </Kartu>
              );
            })}
          <Kartu
            sorot="penutup"
            judul="Ucapan penutup"
            ket="Pilih salah satu, atau tulis sendiri."
            Ikon={Heart}
          >
            <Penutup
              nilai={isi.susun.penutup}
              onUbah={(penutup) => ubah("susun", { ...isi.susun, penutup })}
            />
          </Kartu>
          {tambahan}
          {onSorot && (
            <p className="px-1 text-redup">
              Urutan bagian di atas mengikuti undanganmu. Mau diubah? Buka tab
              Susun.
            </p>
          )}
        </div>
      </div>
    </Bungkus>
  );
}
