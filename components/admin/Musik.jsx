"use client";

import { Pause, Play } from "lucide-react";
import { useState, useTransition } from "react";
import PemutarYouTube from "@/components/landing/PemutarYouTube";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { PAKAI_YOUTUBE } from "@/lib/youtube";
import { Kepala, Kosong } from "./Bagian";
import { Centang, FormAksi, Jendela, Kolom, TombolAksi } from "./Formulir";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
import { aturLagu, periksaLagu, simpanLagu } from "./aksi";
import { unggah } from "./unggah";

const HASIL = {
  aman: { teks: "Bisa diputar", kelas: "text-hijau-tua" },
  hilang: { teks: "Tidak bisa diputar", kelas: "font-bold text-ceri" },
  ragu: { teks: "Belum bisa dicek", kelas: "text-redup" },
};

// "2 tema, 1 undangan", kosong kalau tidak ada yang memakai
const pemakai = (l) =>
  [
    [l.tema?.[0]?.count, "tema"],
    [l.undangan?.[0]?.count, "undangan"],
    [l.pengaturan?.[0]?.count && 1, "halaman depan"],
  ]
    .filter(([n]) => n)
    .map(([n, apa]) => (apa === "halaman depan" ? apa : `${n} ${apa}`))
    .join(", ");

function kesimpulan(hasil) {
  const jumlah = (nilai) =>
    Object.values(hasil).filter((h) => h === nilai).length;
  if (jumlah("hilang"))
    return `${jumlah("hilang")} lagu tidak bisa diputar. Ganti atau hapus dari daftar.`;
  if (jumlah("ragu"))
    return `${jumlah("ragu")} lagu belum bisa dicek karena YouTube tidak menjawab. Coba lagi nanti.`;
  return "Semua lagu YouTube masih bisa diputar.";
}

function FormLagu({ lagu, kelompok, onTutup }) {
  const [jenis, setJenis] = useState(
    lagu.jenis ?? (PAKAI_YOUTUBE ? "youtube" : "berkas"),
  );
  const [berkas, setBerkas] = useState(lagu.berkas ?? "");
  const [suara, setSuara] = useState(lagu.alamat ?? "");
  const [kabar, setKabar] = useState("");
  const [mengunggah, setMengunggah] = useState(false);

  const pilihFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMengunggah(true);
    setKabar("Mengunggah, tunggu sebentar.");
    try {
      setBerkas(await unggah("musik", file));
      setSuara(URL.createObjectURL(file));
      setKabar("File siap. Tekan Simpan lagu.");
    } catch (galat) {
      setKabar(galat.message);
    }
    setMengunggah(false);
  };

  return (
    <Jendela judul={lagu.id ? "Ubah lagu" : "Tambah lagu"} onTutup={onTutup}>
      <FormAksi
        aksi={simpanLagu}
        tombol="Simpan lagu"
        onBerhasil={onTutup}
        terkunci={mengunggah}
      >
        <input type="hidden" name="id" value={lagu.id ?? ""} />
        <input type="hidden" name="berkas" value={berkas} />
        {!PAKAI_YOUTUBE && <input type="hidden" name="jenis" value={jenis} />}
        {PAKAI_YOUTUBE && (
          <fieldset className="mb-5 flex flex-wrap gap-x-7">
            <legend className="font-semibold">Asal lagu</legend>
            {[
              ["youtube", "Link YouTube"],
              ["berkas", "Unggah file"],
            ].map(([nilai, nama]) => (
              <label
                key={nilai}
                className="flex min-h-11 cursor-pointer items-center gap-2.5"
              >
                <input
                  type="radio"
                  name="jenis"
                  value={nilai}
                  checked={jenis === nilai}
                  onChange={() => setJenis(nilai)}
                  className="size-5 accent-ceri"
                />
                {nama}
              </label>
            ))}
          </fieldset>
        )}
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          {jenis === "youtube" ? (
            <Kolom
              label="Link YouTube"
              ket="Videonya terlihat saat lagu diputar, sesuai aturan YouTube."
              className="sm:col-span-2"
            >
              <input
                name="tautan"
                type="url"
                required
                defaultValue={
                  lagu.youtube_id
                    ? `https://www.youtube.com/watch?v=${lagu.youtube_id}`
                    : ""
                }
                placeholder="https://www.youtube.com/watch?v="
                className={KOLOM}
              />
            </Kolom>
          ) : (
            <>
              <Kolom
                label="File lagu"
                ket="MP3, M4A, atau OGG, maksimal 15 MB. Diputar tanpa video."
                className="sm:col-span-2"
              >
                <input
                  type="file"
                  accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/ogg"
                  onChange={pilihFile}
                  disabled={mengunggah}
                  className={KOLOM}
                />
              </Kolom>
              <p role="status" className="empty:hidden sm:col-span-2">
                {kabar}
              </p>
              {suara && (
                <audio controls src={suara} className="w-full sm:col-span-2" />
              )}
              <Kolom
                label="Izin memakai lagu"
                ket="Lagu artis perlu izin pemiliknya. Simpan juga bukti lisensinya."
                className="sm:col-span-2"
              >
                <input
                  name="izin"
                  required
                  maxLength={300}
                  defaultValue={lagu.izin}
                  placeholder="Misalnya lisensi dari situs X, dibeli 23 Desember 2026"
                  className={KOLOM}
                />
              </Kolom>
            </>
          )}
          <Kolom label="Judul">
            <input
              name="judul"
              required
              maxLength={120}
              defaultValue={lagu.judul}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Keterangan">
            <input
              name="keterangan"
              maxLength={200}
              defaultValue={lagu.keterangan}
              placeholder="Penyanyi atau gaya musiknya"
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Kelompok" ket="Pilih yang ada atau tulis baru.">
            <input
              name="kelompok"
              list="kelompok-lagu"
              required
              maxLength={40}
              defaultValue={lagu.kelompok ?? kelompok[0]}
              className={KOLOM}
            />
            <datalist id="kelompok-lagu">
              {kelompok.map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>
          </Kolom>
          <div className="self-center">
            <Centang
              nama="aktif"
              label="Tampil di pilihan lagu"
              defaultChecked={lagu.aktif ?? true}
            />
          </div>
        </div>
      </FormAksi>
    </Jendela>
  );
}

// Muncul di bawah lagu yang sedang diputar. Begitu ditutup, suaranya berhenti.
function Pemutar({ l }) {
  const [gagal, setGagal] = useState("");
  return (
    <div className="col-span-3 pt-1 pb-2">
      {gagal ? (
        <p role="alert" className="font-semibold text-ceri">
          {gagal}
        </p>
      ) : l.jenis === "youtube" ? (
        <PemutarYouTube
          idVideo={l.youtube_id}
          nyala
          onMulai={() => {}}
          onGagal={setGagal}
          className="aspect-video w-full max-w-md rounded-xl"
        />
      ) : (
        <audio
          controls
          autoPlay
          src={l.alamat}
          aria-label={l.judul}
          onError={() =>
            setGagal("File lagunya tidak bisa dibuka. Unggah ulang lewat Ubah.")
          }
          className="h-11 w-full max-w-md"
        />
      )}
      {l.jenis === "youtube" && (
        <a
          href={`https://www.youtube.com/watch?v=${l.youtube_id}`}
          target="_blank"
          rel="noreferrer"
          className={`${TAUTAN} ${FOKUS}`}
        >
          Buka di YouTube
        </a>
      )}
    </div>
  );
}

export default function Musik({ lagu: semua }) {
  const lagu = semua.filter((l) => !l.dihapus_pada);
  const arsip = semua.filter((l) => l.dihapus_pada);
  // Hanya satu lagu yang diputar, jadi cukup disimpan id-nya
  const [diputar, setDiputar] = useState(null);
  const [dibuka, setDibuka] = useState(null);
  const [hasil, setHasil] = useState(null);
  const [galat, setGalat] = useState(false);
  const [memeriksa, mulai] = useTransition();
  const kelompok = [...new Set(lagu.map((l) => l.kelompok))];

  return (
    <>
      <Kepala
        judul={`${lagu.filter((l) => l.aktif).length} lagu aktif`}
        aksi={<TombolTambah apa="lagu" onClick={() => setDibuka({})} />}
      >
        {PAKAI_YOUTUBE
          ? "Lagu YouTube bisa dihapus pemiliknya kapan saja. Cek sesekali supaya undangan tidak kehilangan musik."
          : "Lagu diputar dari file, tanpa video dan tanpa iklan."}
      </Kepala>
      {PAKAI_YOUTUBE && (
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            disabled={memeriksa}
            onClick={() =>
              mulai(async () => {
                try {
                  const baru = await periksaLagu();
                  setHasil(baru);
                  setGalat(false);
                } catch {
                  setGalat(true);
                }
              })
            }
            className={gayaTombol("garis")}
          >
            {memeriksa ? "Sedang mengecek" : "Cek semua lagu YouTube"}
          </button>
          <p role="status" className="font-semibold">
            {galat
              ? "Pengecekan belum berhasil. Coba lagi."
              : hasil && kesimpulan(hasil)}
          </p>
        </div>
      )}
      {!lagu.length && <Kosong>Belum ada lagu.</Kosong>}
      {kelompok.map((k) => (
        <section key={k} className="mb-9">
          <h2 className="mb-2 text-xl font-bold tracking-[-0.02em]">{k}</h2>
          <ul className={DAFTAR}>
            {lagu
              .filter((l) => l.kelompok === k)
              .map((l) => {
                const h = hasil && HASIL[hasil[l.id]];
                const nyala = diputar === l.id;
                return (
                  <li
                    key={l.id}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 border-b border-garis py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => setDiputar(nyala ? null : l.id)}
                      aria-label={`${nyala ? "Hentikan" : "Putar"} ${l.judul}`}
                      title={nyala ? "Hentikan" : "Putar"}
                      className={`grid size-11 cursor-pointer place-items-center rounded-full active:scale-95 ${FOKUS} ${
                        nyala ? "bg-ceri text-white" : "bg-ceri-muda text-ceri"
                      }`}
                    >
                      {nyala ? (
                        <Pause
                          aria-hidden="true"
                          size={19}
                          fill="currentColor"
                        />
                      ) : (
                        <Play
                          aria-hidden="true"
                          size={19}
                          fill="currentColor"
                          className="ml-0.5"
                        />
                      )}
                    </button>
                    <div className={`min-w-0 ${l.aktif ? "" : "text-redup"}`}>
                      <p className="font-bold">
                        {l.judul}
                        {!l.aktif && (
                          <span className="font-normal"> (nonaktif)</span>
                        )}
                      </p>
                      <p className="text-sm text-redup">{l.keterangan}</p>
                      {pemakai(l) && (
                        <p className="text-sm font-semibold text-hijau-tua">
                          Dipakai {pemakai(l)}
                        </p>
                      )}
                      {h && <p className={`text-sm ${h.kelas}`}>{h.teks}</p>}
                    </div>
                    <TombolIkon
                      nama={l.judul}
                      id={l.id}
                      aktif={l.aktif}
                      aksi={aturLagu}
                      onUbah={() => {
                        setDiputar(null);
                        setDibuka(l);
                      }}
                      yakinHapus={
                        pemakai(l)
                          ? `Hapus “${l.judul}” dari pilihan? Lagu ini masih dipakai ${pemakai(l)}, dan di sana tetap berbunyi seperti biasa.`
                          : `Hapus “${l.judul}” permanen? Belum ada yang memakainya.`
                      }
                      className="-mr-2.5 justify-end"
                    />
                    {nyala && <Pemutar l={l} />}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      {arsip.length > 0 && (
        <section className="mb-9">
          <h2 className="text-xl font-bold tracking-[-0.02em]">
            Dihapus, tapi masih dipakai
          </h2>
          <p className="mt-1 mb-2 max-w-[60ch] text-redup">
            Tidak bisa dipilih lagi. Tema dan undangan yang sudah memakainya
            tetap berbunyi sama.
          </p>
          <ul className={DAFTAR}>
            {arsip.map((l) => (
              <li
                key={l.id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-garis py-2.5"
              >
                <div className="min-w-0">
                  <p className="font-bold">{l.judul}</p>
                  <p className="text-sm text-redup">
                    {pemakai(l)
                      ? `Dipakai ${pemakai(l)}`
                      : "Sudah tidak ada yang memakai"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <TombolAksi
                    aksi={aturLagu}
                    data={{ id: l.id, tindakan: "pulihkan" }}
                  >
                    Pulihkan
                  </TombolAksi>
                  {!pemakai(l) && (
                    <TombolAksi
                      aksi={aturLagu}
                      data={{ id: l.id, tindakan: "hapus" }}
                      gaya="teks"
                      yakin={`Hapus “${l.judul}” permanen?`}
                    >
                      Hapus permanen
                    </TombolAksi>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {dibuka && (
        <FormLagu
          lagu={dibuka}
          kelompok={kelompok}
          onTutup={() => setDibuka(null)}
        />
      )}
    </>
  );
}
