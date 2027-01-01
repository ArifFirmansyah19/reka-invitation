"use client";

import {
  Check,
  Download,
  FileUp,
  Link2,
  PencilLine,
  Search,
  Send,
  Trash2,
  UserPlus,
  Zap,
} from "lucide-react";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { Kosong } from "@/components/admin/Bagian";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { bacaTamu } from "@/lib/excel";
import { ambilTitipan } from "@/lib/kontakHp";
import { rupiah } from "@/lib/paket";
import {
  bukaWhatsApp,
  isiPesan,
  pesanBawaan,
  tautanTamu,
} from "@/lib/pesanTamu";
import { uraiTanggal } from "@/lib/tanggal";
import IsiManual from "./IsiManual";
import KirimBerurutan from "./KirimBerurutan";
import UbahPesan from "./UbahPesan";
import { hapusTamu, tambahTamu, tandaiTamu } from "./aksi";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const KARTU =
  "rounded-2xl bg-white p-4 lg:rounded-lg lg:border lg:border-garis";
const KISI = "grid grid-cols-1 gap-3 sm:grid-cols-2";
const SEKALI = 40;
const kunci = (t) => `${t.nama.toLowerCase()}|${t.nomor}`;

function HasilBaca({ hasil, alamat, onSimpan, onTutup, proses }) {
  const { tamu, salah, kembar, galat } = hasil;
  return (
    <Jendela judul={`${tamu.length} tamu siap ditambahkan`} onTutup={onTutup}>
      {kembar > 0 && (
        <p className="mb-3 text-redup">
          {kembar} baris dilewati karena sudah ada di daftar.
        </p>
      )}
      {salah.length > 0 && (
        <div className="mb-5 rounded-2xl bg-kuning-muda p-4 text-kuning-tua lg:rounded">
          <p className="font-bold">
            {salah.length} baris perlu dibetulkan di Excel
          </p>
          <ul className="mt-2 max-h-40 overflow-y-auto">
            {salah.map((s) => (
              <li key={s.baris}>
                Baris {s.baris}
                {s.nama && `, ${s.nama}`}: {s.sebab}
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className={KISI}>
        {tamu.slice(0, SEKALI).map((t, i) => (
          <li key={i} className="min-w-0 rounded-2xl bg-kabut p-4 lg:rounded">
            <DataTamu t={t} alamat={alamat} />
          </li>
        ))}
      </ul>
      {tamu.length > SEKALI && (
        <p className="mt-3 text-redup">dan {tamu.length - SEKALI} tamu lagi.</p>
      )}
      <div className="sticky bottom-0 -mx-5 mt-5 -mb-5 border-t border-garis bg-white px-5 py-3 md:-mx-7 md:-mb-7 md:px-7">
        <p role="alert" className="mb-2 font-semibold text-ceri empty:hidden">
          {galat}
        </p>
        <button
          type="button"
          disabled={proses}
          onClick={tamu.length ? onSimpan : onTutup}
          className={`max-sm:w-full ${gayaTombol("utama")}`}
        >
          {proses
            ? "Menyimpan"
            : tamu.length
              ? `Simpan ${tamu.length} tamu`
              : "Tutup"}
        </button>
      </div>
    </Jendela>
  );
}

// Nilai yang ikut terkirim: nama, nomor, dan link pribadinya
const DataTamu = ({ t, alamat }) => (
  <>
    <p className="font-bold wrap-anywhere">{t.nama}</p>
    <p className="text-redup tabular-nums">{t.nomor}</p>
    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-redup">
      <Link2 aria-hidden="true" size={15} className="shrink-0" />
      <span className="truncate">
        {tautanTamu(alamat, t.nama).replace(/^.*\/u\//, "")}
      </span>
    </p>
  </>
);

function KartuTamu({
  t,
  alamat,
  pesan,
  tayang,
  onKirim,
  onTandai,
  onUbah,
  onHapus,
}) {
  const [lihat, setLihat] = useState(false);
  return (
    <li
      className={`flex min-w-0 flex-col [content-visibility:auto] [contain-intrinsic-size:auto_190px] ${KARTU}`}
    >
      <div className="relative">
        <div className="min-w-0 *:first:pr-26">
          <DataTamu t={t} alamat={alamat} />
        </div>
        <button
          type="button"
          aria-pressed={t.terkirim}
          title={t.terkirim ? "Tandai belum terkirim" : "Tandai sudah terkirim"}
          onClick={onTandai}
          className={`absolute top-0 right-0 inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-semibold ${t.terkirim ? "bg-hijau-muda text-hijau-tua" : "bg-kabut text-redup"} ${FOKUS}`}
        >
          {t.terkirim && <Check aria-hidden="true" size={15} strokeWidth={3} />}
          {t.terkirim ? "Terkirim" : "Belum"}
        </button>
      </div>
      {lihat && (
        <p className="mt-3 rounded-xl rounded-tl-none bg-hijau-muda p-3 text-[15px] whitespace-pre-line wrap-anywhere">
          {pesan}
        </p>
      )}
      <div className="mt-auto flex items-center gap-1 pt-3">
        <button
          type="button"
          disabled={!tayang}
          onClick={onKirim}
          className={`gap-2 bg-hijau! hover:bg-hijau-tua! max-lg:min-h-11! max-lg:px-4! ${gayaTombol("utama")}`}
        >
          <Send aria-hidden="true" size={17} />
          {t.terkirim ? "Kirim lagi" : "Kirim"}
        </button>
        <button
          type="button"
          aria-expanded={lihat}
          onClick={() => setLihat(!lihat)}
          className={`mr-auto min-h-11 cursor-pointer rounded-lg px-3 font-bold text-redup hover:text-tinta ${FOKUS}`}
        >
          {lihat ? "Tutup" : "Pesan"}
        </button>
        <button
          type="button"
          aria-label={`Ubah ${t.nama}`}
          title="Ubah"
          onClick={onUbah}
          className={gayaTombol("ikon")}
        >
          <PencilLine aria-hidden="true" size={18} />
        </button>
        <button
          type="button"
          aria-label={`Hapus ${t.nama}`}
          title="Hapus"
          onClick={onHapus}
          className={gayaTombol("ikon")}
        >
          <Trash2 aria-hidden="true" size={18} className="text-ceri" />
        </button>
      </div>
    </li>
  );
}

const Angka = ({ nilai, nama }) => (
  <div className="min-w-0">
    <dt className="text-sm text-white/85">{nama}</dt>
    <dd className="text-[32px] leading-none font-extrabold tracking-[-0.04em] tabular-nums">
      {nilai}
    </dd>
  </div>
);

// Daftar tamu satu undangan dan pengirimannya lewat WhatsApp pemiliknya
// sendiri. hapus: tanggal terakhir data tamunya disimpan. hargaLangsung: harga
// per pesan kalau dikirimkan sekaligus lewat WhatsApp resmi.
export default function WaBlast({
  undangan: u,
  tamu,
  alamat,
  batas,
  hapus,
  hargaLangsung,
  kontakGagal,
}) {
  const [jendela, setJendela] = useState("");
  const [baca, setBaca] = useState(null);
  const [kabar, setKabar] = useState(
    kontakGagal ? "Kontaknya belum terkirim. Bagikan sekali lagi, ya." : "",
  );
  // Kontak yang baru dibagikan dari aplikasi Kontak langsung masuk ke isian
  const [kontakMasuk, setKontakMasuk] = useState(null);
  useEffect(() => {
    ambilTitipan()
      .then((kontak) => {
        if (!kontak) return;
        setKontakMasuk(kontak);
        setJendela("manual");
      })
      .catch((galat) => setKabar(galat.message));
  }, []);
  const [saring, setSaring] = useState("semua");
  const [cari, setCari] = useState("");
  const [banyak, setBanyak] = useState(SEKALI);
  const [pesan, setPesan] = useState(u.pesan_wa || pesanBawaan());
  const [proses, mulai] = useTransition();
  // Tanda terkirim langsung berubah tanpa menunggu server
  const [tanda, setTanda] = useState({});
  const [tampil, hilangkan] = useOptimistic(tamu, (lama, id) =>
    id === "semua" ? [] : lama.filter((t) => t.id !== id),
  );
  const daftar = tampil.map((t) => ({
    ...t,
    terkirim: tanda[t.id] ?? Boolean(t.dikirim_pada),
  }));
  const belum = daftar.filter((t) => !t.terkirim);
  const jumlah = {
    semua: daftar.length,
    belum: belum.length,
    sudah: daftar.length - belum.length,
  };
  const kata = cari.trim().toLowerCase();
  const hasil = daftar.filter(
    (t) =>
      (saring === "semua" || t.terkirim === (saring === "sudah")) &&
      `${t.nama} ${t.nomor}`.toLowerCase().includes(kata),
  );
  const tayang = u.keadaan === "aktif";
  const pesanUntuk = (t) => isiPesan(pesan, { u, alamat, nama: t.nama });

  const tandai = async (t, terkirim) => {
    setTanda((lama) => ({ ...lama, [t.id]: terkirim }));
    const jawab = await tandaiTamu(t.id, terkirim).catch(() => ({
      galat: true,
    }));
    if (jawab.galat)
      setKabar(`Tanda untuk ${t.nama} belum tersimpan. Cek internet.`);
  };
  const kirim = (t) => {
    bukaWhatsApp(t.nomor, pesanUntuk(t));
    tandai(t, true);
  };
  const saringBaru = (semua) => {
    const ada = new Set(daftar.map(kunci));
    return semua.filter((t) => !ada.has(kunci(t)) && ada.add(kunci(t)));
  };
  const pilihFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setKabar("");
    try {
      const { tamu: semua, salah } = await bacaTamu(file);
      const baru = saringBaru(semua);
      setBaca({ tamu: baru, salah, kembar: semua.length - baru.length });
    } catch (galat) {
      setKabar(galat.message);
    }
  };
  const jalankan = (tugas) =>
    mulai(async () => {
      const jawab = await tugas();
      setKabar(jawab.galat ?? jawab.pesan);
      if (jawab.galat)
        setBaca((lama) => lama && { ...lama, galat: jawab.galat });
      else setBaca(null);
    });

  const TOMBOL =
    "inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded px-5 text-center leading-tight font-bold outline-offset-3 transition-colors has-focus-visible:outline-3 focus-visible:outline-3 focus-visible:outline-white max-lg:rounded-xl max-sm:px-3 max-sm:text-[15px]";
  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1fr_360px] xl:gap-x-8 xl:gap-y-6">
      <section className="min-w-0 rounded-3xl bg-hijau-tua p-5 text-white lg:rounded-lg lg:p-7 xl:col-span-2">
        <dl className="grid grid-cols-3 gap-4 sm:max-w-md">
          <Angka nilai={jumlah.semua} nama="Tamu" />
          <Angka nilai={jumlah.sudah} nama="Terkirim" />
          <Angka nilai={jumlah.belum} nama="Belum" />
        </dl>
        {daftar.length > 0 && (
          <div
            role="progressbar"
            aria-label="Undangan terkirim"
            aria-valuemin={0}
            aria-valuemax={jumlah.semua}
            aria-valuenow={jumlah.sudah}
            className="mt-4 h-2 overflow-hidden rounded-full bg-white/20"
          >
            <div
              className="h-full rounded-full bg-hijau-lembut transition-[width] duration-500"
              style={{ width: `${(jumlah.sudah / jumlah.semua) * 100}%` }}
            />
          </div>
        )}
        <div className="mt-5 grid gap-2.5 sm:flex sm:flex-wrap">
          {belum.length > 0 && (
            <button
              type="button"
              disabled={!tayang}
              onClick={() => setJendela("blast")}
              className={`bg-white text-tinta hover:bg-kabut disabled:opacity-60 ${TOMBOL}`}
            >
              <Send aria-hidden="true" size={19} />
              Blast ke {belum.length} tamu
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5 sm:flex">
            <label
              className={`has-focus-visible:outline-white ${daftar.length ? "bg-white/15 hover:bg-white hover:text-tinta" : "bg-white text-tinta hover:bg-kabut"} ${TOMBOL}`}
            >
              <FileUp aria-hidden="true" size={19} className="shrink-0" />
              Unggah Excel
              <input
                type="file"
                accept=".xlsx,.csv"
                onChange={pilihFile}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => setJendela("manual")}
              className={`bg-white/15 hover:bg-white hover:text-tinta ${TOMBOL}`}
            >
              <UserPlus aria-hidden="true" size={19} className="shrink-0" />
              Isi manual
            </button>
          </div>
          <a
            href="/template-tamu-reka.xlsx"
            download
            className={`bg-white/15 hover:bg-white hover:text-tinta ${TOMBOL}`}
          >
            <Download aria-hidden="true" size={19} className="shrink-0" />
            Unduh template Excel
          </a>
        </div>
        {hargaLangsung > 0 && (
          <div className="mt-5 flex gap-3 border-t border-white/20 pt-4">
            <Zap
              aria-hidden="true"
              size={22}
              className="mt-0.5 shrink-0 text-kuning"
            />
            <div>
              <p className="font-bold">
                Segera hadir: blast langsung, {rupiah(hargaLangsung)} per pesan
              </p>
              <p className="max-w-[60ch] text-white/85">
                Sekali tekan, semua terkirim tanpa membuka WhatsApp satu per
                satu.
                {belum.length > 0 &&
                  ` Untuk ${belum.length} tamu: ${rupiah(belum.length * hargaLangsung)}.`}{" "}
                Kirim lewat WhatsApp kamu sendiri tetap gratis.
              </p>
            </div>
          </div>
        )}
        {hapus && (
          <p className="mt-4 text-sm text-white/85">
            Data tamu terhapus otomatis setelah {uraiTanggal(hapus).pendek},
            sehari sesudah acara.
          </p>
        )}
      </section>

      {!tayang && (
        <p className="rounded-2xl bg-kuning-muda px-4 py-3 text-kuning-tua lg:rounded xl:col-span-2">
          Undangannya belum tayang, jadi linknya belum bisa dibuka tamu. Daftar
          tamu boleh disiapkan dari sekarang.
        </p>
      )}

      <section
        className={`min-w-0 xl:sticky xl:top-22 xl:order-last ${KARTU} lg:p-5`}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className={JUDUL}>Isi pesan</h2>
          <button
            type="button"
            onClick={() => setJendela("pesan")}
            className={`gap-2 ${gayaTombol("teks")}`}
          >
            <PencilLine aria-hidden="true" size={17} />
            Ubah
          </button>
        </div>
        <p className="max-h-44 overflow-y-auto rounded-xl rounded-tl-none bg-hijau-muda p-4 text-[15px] whitespace-pre-line wrap-anywhere xl:max-h-96">
          {pesanUntuk(daftar[0] ?? { nama: "Om Hani dan Bu Andini" })}
        </p>
      </section>

      <section className="min-w-0">
        <p
          role="status"
          className="mb-4 rounded-2xl bg-white px-4 py-3 font-semibold empty:hidden lg:rounded lg:bg-kabut"
        >
          {kabar}
        </p>
        <h2 className={`mb-3 ${JUDUL}`}>
          Data tamu
          <span className="font-normal text-redup">
            {" "}
            {daftar.length}
            {batas ? ` dari ${batas}` : ""}
          </span>
        </h2>
        {daftar.length === 0 ? (
          <Kosong>
            Belum ada tamu. Unggah Excel, atau tekan Isi manual untuk memilih
            dari kontak HP.
          </Kosong>
        ) : (
          <>
            <label className="relative mb-3 block">
              <span className="sr-only">Cari tamu</span>
              <Search
                aria-hidden="true"
                size={19}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup"
              />
              <input
                type="search"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setBanyak(SEKALI);
                }}
                placeholder="Cari nama atau nomor"
                className={`h-12 w-full rounded border-[1.5px] border-tepi bg-white pr-3 pl-11 placeholder:text-redup max-lg:rounded-full max-lg:border ${FOKUS}`}
              />
            </label>
            <div className="mb-4 flex flex-wrap gap-2">
              {[
                ["semua", "Semua"],
                ["belum", "Belum"],
                ["sudah", "Terkirim"],
              ].map(([id, nama]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={saring === id}
                  onClick={() => {
                    setSaring(id);
                    setBanyak(SEKALI);
                  }}
                  className={`min-h-11 max-lg:rounded-full max-lg:border ${pilihan(saring === id)} ${FOKUS}`}
                >
                  {nama} {jumlah[id]}
                </button>
              ))}
            </div>
            {hasil.length === 0 && <Kosong>Tidak ada yang cocok.</Kosong>}
            <ul className={KISI}>
              {hasil.slice(0, banyak).map((t) => (
                <KartuTamu
                  key={t.id}
                  t={t}
                  alamat={alamat}
                  pesan={pesanUntuk(t)}
                  tayang={tayang}
                  onKirim={() => kirim(t)}
                  onTandai={() => tandai(t, !t.terkirim)}
                  onUbah={() => setJendela(t)}
                  onHapus={() =>
                    window.confirm(`Hapus ${t.nama} dari daftar tamu?`) &&
                    jalankan(async () => {
                      hilangkan(t.id);
                      return hapusTamu(u.id, t.id);
                    })
                  }
                />
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap justify-between gap-3">
              {hasil.length > banyak && (
                <button
                  type="button"
                  onClick={() => setBanyak(banyak + SEKALI * 2)}
                  className={`max-sm:w-full ${gayaTombol("garis")}`}
                >
                  Tampilkan lagi, sisa {hasil.length - banyak}
                </button>
              )}
              <button
                type="button"
                disabled={proses}
                onClick={() =>
                  window.confirm(
                    "Hapus semua tamu dari daftar? Tidak bisa dikembalikan.",
                  ) &&
                  jalankan(async () => {
                    hilangkan("semua");
                    return hapusTamu(u.id, "semua");
                  })
                }
                className={`max-sm:w-full ${gayaTombol("teks")}`}
              >
                Hapus semua tamu
              </button>
            </div>
          </>
        )}
      </section>

      {baca && (
        <HasilBaca
          hasil={baca}
          alamat={alamat}
          proses={proses}
          onTutup={() => setBaca(null)}
          onSimpan={() => jalankan(() => tambahTamu(u.id, baca.tamu))}
        />
      )}
      {(jendela === "manual" || jendela.id) && (
        <IsiManual
          undangan={u.id}
          tamu={jendela.id ? jendela : null}
          saringBaru={saringBaru}
          kontak={jendela.id ? null : kontakMasuk}
          onBeres={(tulisan) => {
            setKabar(tulisan);
            setJendela("");
            setKontakMasuk(null);
          }}
          onTutup={() => {
            setJendela("");
            setKontakMasuk(null);
          }}
        />
      )}
      {jendela === "pesan" && (
        <UbahPesan
          u={u}
          awal={pesan}
          alamat={alamat}
          contoh={daftar[0]?.nama}
          onSimpan={(baru) => {
            setPesan(baru);
            setKabar("Pesan tersimpan.");
            setJendela("");
          }}
          onTutup={() => setJendela("")}
        />
      )}
      {jendela === "blast" && (
        <KirimBerurutan
          antrean={belum}
          pesanUntuk={pesanUntuk}
          onKirim={kirim}
          onTutup={() => setJendela("")}
        />
      )}
    </div>
  );
}
