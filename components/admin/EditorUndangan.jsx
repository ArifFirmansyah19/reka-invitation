"use client";

import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { ambilUntukPesanan, hapusDraf, saring, tulisDraf } from "@/lib/draf";
import { rapikanSusun } from "@/lib/susun";
import EditorAmplop from "./EditorAmplop";
import { FormAksi, Kolom } from "./Formulir";
import ModeSusun, { PilihMode } from "./ModeSusun";
import PilihLagu from "./PilihLagu";
import { KOLOM, gayaTombol } from "./gaya";
import { Pengunggah } from "./unggah";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const BAGIAN = "mt-10 grid gap-x-5 gap-y-4 sm:grid-cols-2";
const TOMBOL_FOTO = `max-sm:size-9! ${gayaTombol("ikon")}`;
const keTitikDua = (jam = "") => jam.replace(".", ":");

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
      onInput={(e) => {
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

function Orang({ judul, nama, panggilan, isi, onUbah }) {
  return (
    <section className={BAGIAN}>
      <h2 className={`${JUDUL} sm:col-span-2`}>{judul}</h2>
      <Kolom label="Nama panggilan">
        <input
          name={nama}
          required
          maxLength={20}
          defaultValue={panggilan}
          className={KOLOM}
        />
      </Kolom>
      <Kolom label="Nama lengkap">
        <input
          maxLength={80}
          value={isi.lengkap ?? ""}
          onChange={(e) => onUbah({ ...isi, lengkap: e.target.value })}
          className={KOLOM}
        />
      </Kolom>
      <Kolom label="Keluarga" className="sm:col-span-2">
        <input
          maxLength={160}
          value={isi.keluarga ?? ""}
          onChange={(e) => onUbah({ ...isi, keluarga: e.target.value })}
          placeholder="Putri kedua dari Bapak … dan Ibu …"
          className={KOLOM}
        />
      </Kolom>
      <Kolom
        label="Instagram"
        ket="Boleh dikosongkan."
        className="sm:col-span-2"
      >
        <input
          maxLength={31}
          autoCapitalize="none"
          value={isi.instagram ?? ""}
          onChange={(e) => onUbah({ ...isi, instagram: e.target.value })}
          placeholder="@namapengguna"
          className={KOLOM}
        />
      </Kolom>
    </section>
  );
}

// pakaiDraf: undangan yang masih kosong diisi dari draf halaman coba.
// untukAdmin: datanya dikirim ke admin, bukan disusun sendiri.
// desain: tema lengkap untuk pratinjau Mode Susun. mode diisi kalau pilihannya
// ada di luar formulir ini.
// onCoba diisi halaman coba. Bagian tema dan alamat undangan tidak ditampilkan.
export default function EditorUndangan({
  aksi,
  undangan,
  tema,
  lagu,
  batasFoto,
  alamatFoto,
  onCoba,
  pakaiDraf,
  untukAdmin = false,
  onBerhasil,
  desain = [],
  mode: modeLuar,
}) {
  const namaTombol = untukAdmin ? "Kirim ke admin" : "Simpan undangan";
  const unggahFotoUndangan = useUnggahFoto();
  const awal = undangan.isi;
  const [isi, setIsi] = useState(() => ({
    wanita: awal.wanita ?? {},
    pria: awal.pria ?? {},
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
    siaran: awal.siaran ?? "",
    susun: rapikanSusun(awal.susun),
    foto: { galeri: [], ...awal.foto },
  }));
  // Foto yang baru diunggah ditampilkan dari memori browser
  const [tampil, setTampil] = useState({});
  const [kabar, setKabar] = useState("");
  const [mengunggah, setMengunggah] = useState(false);

  useEffect(() => onCoba?.({ isi }), [onCoba, isi]);

  const [modeDalam, setModeDalam] = useState("isi");
  const mode = modeLuar ?? modeDalam;
  // Isian yang tidak dipegang React dibaca sekali saat masuk Mode Susun
  const [dasar, setDasar] = useState(undangan);
  const gantiMode = (baru, formulir) => {
    const data = new FormData(formulir);
    setDasar({
      wanita: String(data.get("wanita") ?? ""),
      pria: String(data.get("pria") ?? ""),
      tanggal_acara: String(data.get("tanggal") ?? ""),
      tema_id: String(data.get("tema_id") ?? ""),
    });
    setModeDalam(baru);
  };

  const [dariDraf, setDariDraf] = useState("");
  const [laguDraf, setLaguDraf] = useState(null);
  const sudahDraf = useRef(false);
  useEffect(() => {
    if (!pakaiDraf || sudahDraf.current) return;
    if (awal.acara?.length || awal.foto?.utama || awal.tempat?.nama) return;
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
      let gagal = 0;
      const naikkan = async (x) => {
        if (!x) return null;
        // Sudah terunggah sebelumnya, halamannya dimuat ulang sebelum disimpan
        if (!x.berkas) return x.url ? { url: x.url, y: x.y } : null;
        try {
          const file = new File([x.berkas], "foto.jpg", {
            type: x.berkas.type,
          });
          const { foto: f, tampil: url } = await unggahFotoUndangan(file);
          setTampil((lama) => ({ ...lama, [f.url]: url }));
          return { url: f.url, y: x.y ?? 30 };
        } catch {
          gagal++;
          return null;
        }
      };
      const jadi = { galeri: [] };
      for (const slot of ["utama", "wanita", "pria"])
        jadi[slot] = await naikkan(foto[slot]);
      for (const x of foto.galeri.slice(0, batasFoto)) {
        const f = await naikkan(x);
        if (f) jadi.galeri.push(f);
      }
      const hadiah = [];
      for (const { berkas, ...a } of amplop)
        hadiah.push(
          berkas ? { ...a, gambar: (await naikkan({ berkas }))?.url ?? "" } : a,
        );
      setIsi((lama) => ({
        ...lama,
        foto: jadi,
        ...(hadiah.length && { amplop: hadiah }),
      }));
      if (!gagal)
        await tulisDraf({
          ...d,
          baris: {
            ...d.baris,
            isi: { ...d.baris.isi, foto: jadi },
          },
        });
      setMengunggah(false);
      setDariDraf(
        gagal
          ? `Isian dari Coba isi sudah masuk, tapi ${gagal} foto belum terunggah. Tambahkan lagi di bagian Foto, lalu tekan ${namaTombol}.`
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
  const ubahFoto = (slot) => (foto, url) => {
    if (url) setTampil((lama) => ({ ...lama, [foto.url]: url }));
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

  const tambahGaleri = async (e) => {
    const file = [...e.target.files].slice(0, sisaGaleri);
    e.target.value = "";
    if (!file.length) return;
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
  };

  const Bungkus = onCoba ? FormCoba : FormAksi;
  return (
    <Bungkus
      {...(onCoba
        ? { onCoba }
        : {
            aksi,
            tombol: namaTombol,
            samping: untukAdmin ? ["simpan", "Simpan dulu"] : undefined,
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
      {!modeLuar && !untukAdmin && desain.length > 0 && (
        <PilihMode mode={mode} onGanti={gantiMode} />
      )}
      {mode === "susun" && (
        <ModeSusun
          isi={isi}
          dasar={dasar}
          tema={desain.find((t) => t.id === dasar.tema_id) ?? desain[0]}
          alamat={alamat}
          batasFoto={batasFoto}
          pratinjau={!onCoba}
          onUbah={(susun) => ubah("susun", susun)}
        />
      )}
      {/* Tetap terpasang di Mode Susun supaya isiannya ikut tersimpan. Kalau
          ada yang wajib diisi, tampilannya kembali ke sini. */}
      <div
        hidden={mode === "susun"}
        onInvalidCapture={() => mode === "susun" && setModeDalam("isi")}
      >
        {!onCoba && (
          <>
            <input type="hidden" name="id" value={undangan.id} />
            <p
              role="status"
              className="mb-7 rounded-xl bg-hijau-muda p-4 font-semibold text-hijau-tua empty:hidden"
            >
              {dariDraf}
            </p>
            <section className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              <h2 className={`${JUDUL} sm:col-span-2`}>Tampilan</h2>
              <Kolom label="Tema">
                <select
                  name="tema_id"
                  defaultValue={undangan.tema_id}
                  className={KOLOM}
                >
                  {tema.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nama}
                    </option>
                  ))}
                </select>
              </Kolom>
              <Kolom label="Lagu">
                <PilihLagu
                  lagu={lagu}
                  name="lagu_id"
                  key={laguDraf}
                  defaultValue={laguDraf ?? undangan.lagu_id ?? ""}
                />
              </Kolom>
              {untukAdmin ? (
                <input type="hidden" name="slug" value={undangan.slug} />
              ) : (
                <Kolom
                  label="Alamat undangan"
                  ket="Huruf kecil, angka, dan tanda hubung. Jangan diubah setelah dibagikan."
                  className="sm:col-span-2"
                >
                  <input
                    name="slug"
                    required
                    minLength={3}
                    maxLength={60}
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    defaultValue={undangan.slug}
                    className={KOLOM}
                  />
                </Kolom>
              )}
            </section>
          </>
        )}

        <Orang
          judul="Mempelai wanita"
          nama="wanita"
          panggilan={undangan.wanita}
          isi={isi.wanita}
          onUbah={(o) => ubah("wanita", o)}
        />
        <Orang
          judul="Mempelai pria"
          nama="pria"
          panggilan={undangan.pria}
          isi={isi.pria}
          onUbah={(o) => ubah("pria", o)}
        />

        <section id="acara" className={`scroll-mt-20 ${BAGIAN}`}>
          <h2 className={`${JUDUL} sm:col-span-2`}>Acara</h2>
          <Kolom label="Tanggal">
            <input
              name="tanggal"
              type="date"
              required
              defaultValue={undangan.tanggal_acara}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Zona waktu">
            <select
              value={isi.zona}
              onChange={(e) => ubah("zona", e.target.value)}
              className={KOLOM}
            >
              {["WIB", "WITA", "WIT"].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </Kolom>
          {isi.acara.map((a, i) => (
            <div
              key={i}
              className="grid grid-cols-2 items-end gap-x-3 gap-y-2 sm:col-span-2 sm:grid-cols-[1.4fr_1fr_1fr_auto]"
            >
              <Kolom label="Nama acara" className="max-sm:col-span-2">
                <input
                  maxLength={40}
                  value={a.nama}
                  onChange={(e) =>
                    ubahBaris("acara", i, { nama: e.target.value })
                  }
                  className={KOLOM}
                />
              </Kolom>
              <Kolom label="Mulai">
                <input
                  type="time"
                  value={keTitikDua(a.mulai)}
                  onChange={(e) =>
                    ubahBaris("acara", i, { mulai: e.target.value })
                  }
                  className={KOLOM}
                />
              </Kolom>
              <Kolom label="Selesai">
                <input
                  type="time"
                  value={keTitikDua(a.selesai)}
                  onChange={(e) =>
                    ubahBaris("acara", i, { selesai: e.target.value })
                  }
                  className={KOLOM}
                />
              </Kolom>
              <button
                type="button"
                onClick={() => buang("acara", i)}
                aria-label={`Hapus acara ${a.nama}`}
                className={`${gayaTombol("teks")} justify-self-start`}
              >
                Hapus
              </button>
              {i > 0 && (
                <details
                  open={Boolean(a.tanggal || a.tempat) || undefined}
                  className="col-span-full"
                >
                  <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">
                    Hari atau tempatnya berbeda
                  </summary>
                  <div className="grid gap-x-3 gap-y-3 pb-3 sm:grid-cols-2">
                    <Kolom label="Tanggal" ket="Kosongkan kalau harinya sama.">
                      <input
                        type="date"
                        value={a.tanggal ?? ""}
                        onChange={(e) =>
                          ubahBaris("acara", i, { tanggal: e.target.value })
                        }
                        className={KOLOM}
                      />
                    </Kolom>
                    <Kolom
                      label="Nama tempat"
                      ket="Kosongkan kalau tempatnya sama."
                    >
                      <input
                        maxLength={100}
                        value={a.tempat ?? ""}
                        onChange={(e) =>
                          ubahBaris("acara", i, { tempat: e.target.value })
                        }
                        className={KOLOM}
                      />
                    </Kolom>
                    <Kolom label="Alamat" className="sm:col-span-2">
                      <input
                        maxLength={200}
                        value={a.alamat ?? ""}
                        onChange={(e) =>
                          ubahBaris("acara", i, { alamat: e.target.value })
                        }
                        className={KOLOM}
                      />
                    </Kolom>
                  </div>
                </details>
              )}
            </div>
          ))}
          {isi.acara.length < 4 && (
            <button
              type="button"
              onClick={() =>
                ubah("acara", [
                  ...isi.acara,
                  { nama: "", mulai: "", selesai: "" },
                ])
              }
              className={`${gayaTombol("garis")} justify-self-start`}
            >
              Tambah acara
            </button>
          )}
          <Kolom label="Nama tempat" className="sm:col-span-2">
            <input
              maxLength={100}
              value={isi.tempat.nama ?? ""}
              onChange={(e) =>
                ubah("tempat", { ...isi.tempat, nama: e.target.value })
              }
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Alamat"
            ket="Dipakai untuk tombol peta, jadi tulis selengkap mungkin."
            className="sm:col-span-2"
          >
            <input
              maxLength={200}
              value={isi.tempat.alamat ?? ""}
              onChange={(e) =>
                ubah("tempat", { ...isi.tempat, alamat: e.target.value })
              }
              className={KOLOM}
            />
          </Kolom>
        </section>

        <section id="foto" className="mt-10 scroll-mt-20">
          <h2 className={JUDUL}>Foto</h2>
          <p className="mt-1 mb-4 text-redup">
            Foto utama wajib ada sebelum undangan tayang.
          </p>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
            {[
              ["utama", "Foto utama"],
              ["wanita", "Mempelai wanita"],
              ["pria", "Mempelai pria"],
            ].map(([slot, label]) => (
              <KotakFoto
                key={slot}
                label={label}
                foto={isi.foto[slot]}
                alamat={alamat}
                onGanti={ubahFoto(slot)}
                onKabar={setKabar}
              />
            ))}
          </div>
          <h3 className="mt-7 mb-2 font-semibold">
            Galeri ({isi.foto.galeri.length} dari {batasFoto})
          </h3>
          {isi.foto.galeri.length > 0 && (
            <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {isi.foto.galeri.map((f, i) => (
                <li key={f.url}>
                  <div
                    role="img"
                    aria-label={`Foto galeri ${i + 1}`}
                    className="aspect-3/4 rounded"
                    style={{
                      background: `url("${alamat(f.url)}") 50% ${f.y}% / cover`,
                    }}
                  />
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
                      onClick={() =>
                        ubah("foto", {
                          ...isi.foto,
                          galeri: isi.foto.galeri.filter((_, n) => n !== i),
                        })
                      }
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
        </section>

        <section className="mt-10">
          <h2 className={JUDUL}>Cerita</h2>
          <p className="mt-1 mb-4 text-redup">
            Boleh dikosongkan. Bagian ini tidak tampil kalau kosong.
          </p>
          {isi.cerita.map((c, i) => (
            <div
              key={i}
              className="mb-5 grid gap-x-4 gap-y-3 border-b border-garis pb-5 sm:grid-cols-[150px_1fr]"
            >
              <Kolom label="Waktu">
                <input
                  maxLength={20}
                  value={c.waktu}
                  placeholder="2022"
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
                  onChange={(e) =>
                    ubahBaris("cerita", i, { judul: e.target.value })
                  }
                  className={KOLOM}
                />
              </Kolom>
              <Kolom label="Isi" className="sm:col-span-2">
                <textarea
                  rows={3}
                  maxLength={500}
                  value={c.isi}
                  onChange={(e) =>
                    ubahBaris("cerita", i, { isi: e.target.value })
                  }
                  className={KOLOM}
                />
              </Kolom>
              <button
                type="button"
                onClick={() => buang("cerita", i)}
                className={`${gayaTombol("teks")} justify-self-start`}
              >
                Hapus cerita ini
              </button>
            </div>
          ))}
          {isi.cerita.length < 8 && (
            <button
              type="button"
              onClick={() =>
                ubah("cerita", [
                  ...isi.cerita,
                  { waktu: "", judul: "", isi: "" },
                ])
              }
              className={gayaTombol("garis")}
            >
              Tambah cerita
            </button>
          )}
        </section>

        <section className={BAGIAN}>
          <div className="sm:col-span-2">
            <h2 className={JUDUL}>Tambahan</h2>
            <p className="mt-1 text-redup">
              Semuanya boleh dikosongkan. Yang kosong tidak tampil di undangan.
            </p>
          </div>
          <Kolom label="Kutipan atau ayat" className="sm:col-span-2">
            <textarea
              rows={3}
              maxLength={400}
              value={isi.kutipan.teks ?? ""}
              onChange={(e) =>
                ubah("kutipan", { ...isi.kutipan, teks: e.target.value })
              }
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Sumber kutipan" className="sm:col-span-2">
            <input
              maxLength={80}
              value={isi.kutipan.sumber ?? ""}
              onChange={(e) =>
                ubah("kutipan", { ...isi.kutipan, sumber: e.target.value })
              }
              placeholder="Misalnya nama surah atau penulisnya"
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Turut mengundang"
            ket="Satu nama tiap baris, paling banyak 24."
            className="sm:col-span-2"
          >
            <textarea
              rows={4}
              value={isi.turut.join("\n")}
              onChange={(e) =>
                ubah("turut", e.target.value.split("\n").slice(0, 24))
              }
              placeholder={"Keluarga Besar Bapak …\nKeluarga Besar Ibu …"}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Pesan warna busana" className="sm:col-span-2">
            <input
              maxLength={160}
              value={isi.busana.catatan ?? ""}
              onChange={(e) =>
                ubah("busana", { ...isi.busana, catatan: e.target.value })
              }
              placeholder="Pakai yang nyaman, dengan warna senada ini."
              className={KOLOM}
            />
          </Kolom>
          <div className="sm:col-span-2">
            <p className="mb-1.5 font-semibold">Warna busana</p>
            <div className="flex flex-wrap items-center gap-3">
              {isi.busana.warna.map((w, i) => (
                <div key={i} className="flex flex-col items-center">
                  <input
                    type="color"
                    aria-label={`Warna busana ${i + 1}`}
                    value={w}
                    onChange={(e) =>
                      ubah("busana", {
                        ...isi.busana,
                        warna: isi.busana.warna.map((x, n) =>
                          n === i ? e.target.value : x,
                        ),
                      })
                    }
                    className="size-13 cursor-pointer rounded border border-tepi bg-white p-1"
                  />
                  <button
                    type="button"
                    aria-label={`Hapus warna busana ${i + 1}`}
                    onClick={() =>
                      ubah("busana", {
                        ...isi.busana,
                        warna: isi.busana.warna.filter((_, n) => n !== i),
                      })
                    }
                    className={`mt-2 text-sm ${gayaTombol("teks")}`}
                  >
                    Hapus
                  </button>
                </div>
              ))}
              {isi.busana.warna.length < 5 && (
                <button
                  type="button"
                  onClick={() =>
                    ubah("busana", {
                      ...isi.busana,
                      warna: [...isi.busana.warna, "#C9B98A"],
                    })
                  }
                  className={gayaTombol("garis")}
                >
                  Tambah warna
                </button>
              )}
            </div>
          </div>
          <Kolom
            label="Link siaran langsung"
            ket="YouTube, Instagram, TikTok, atau Zoom."
            className="sm:col-span-2"
          >
            <input
              type="url"
              maxLength={300}
              pattern="https://.+"
              value={isi.siaran}
              onChange={(e) => ubah("siaran", e.target.value)}
              placeholder="https://"
              className={KOLOM}
            />
          </Kolom>
        </section>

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
      </div>
    </Bungkus>
  );
}
