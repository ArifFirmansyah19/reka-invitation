"use client";

import {
  Check,
  Download,
  FileUp,
  Search,
  Send,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { Kosong, Status } from "@/components/admin/Bagian";
import { FormAksi, Jendela, Kolom } from "@/components/admin/Formulir";
import { DAFTAR, KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { bacaTamu, rapikanNomor } from "@/lib/excel";
import { bukaWhatsApp, isiPesan, pesanBawaan } from "@/lib/pesanTamu";
import KirimBerurutan from "./KirimBerurutan";
import { hapusTamu, simpanPesan, tambahTamu, tandaiTamu } from "./aksi";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";
const KARTU =
  "max-lg:rounded-2xl max-lg:bg-white max-lg:p-5 lg:border-t lg:border-garis lg:pt-6";
const kunci = (t) => `${t.nama.toLowerCase()}|${t.nomor}`;

function HasilBaca({ hasil, onSimpan, onTutup, proses, galat }) {
  const { tamu, salah, kembar } = hasil;
  return (
    <Jendela judul={`${tamu.length} tamu siap ditambahkan`} onTutup={onTutup}>
      {kembar > 0 && (
        <p className="mb-3 text-redup">
          {kembar} baris dilewati karena sudah ada di daftar.
        </p>
      )}
      {salah.length > 0 && (
        <div className="mb-5 rounded bg-kuning-muda p-4 text-kuning-tua max-lg:rounded-2xl">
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
      {tamu.length > 0 && (
        <ul className="max-h-72 overflow-y-auto border-y border-garis">
          {tamu.map((t, i) => (
            <li
              key={i}
              className="flex justify-between gap-4 border-b border-garis py-2.5 last:border-0"
            >
              <span className="font-semibold wrap-anywhere">{t.nama}</span>
              <span className="text-redup tabular-nums">{t.nomor}</span>
            </li>
          ))}
        </ul>
      )}
      <p role="alert" className="mt-4 font-semibold text-ceri empty:hidden">
        {galat}
      </p>
      <button
        type="button"
        disabled={proses}
        onClick={tamu.length ? onSimpan : onTutup}
        className={`mt-5 max-lg:w-full ${gayaTombol("utama")}`}
      >
        {proses
          ? "Menyimpan"
          : tamu.length
            ? `Simpan ${tamu.length} tamu`
            : "Tutup"}
      </button>
    </Jendela>
  );
}

function TambahSatu({ undangan, onTutup }) {
  return (
    <Jendela judul="Tambah tamu" onTutup={onTutup}>
      <FormAksi
        aksi={async (_, isi) => {
          const nomor = rapikanNomor(isi.get("nomor"));
          if (!nomor)
            return { galat: "Nomor HP belum benar. Contoh: 6281234567890." };
          return tambahTamu(undangan, [{ nama: isi.get("nama"), nomor }]);
        }}
        tombol="Simpan tamu"
        onBerhasil={onTutup}
        className="grid gap-4"
      >
        <Kolom
          label="Nama"
          ket="Ditulis persis seperti yang tampil di undangan."
        >
          <input
            name="nama"
            required
            maxLength={60}
            placeholder="Om Hani dan Bu Andini"
            className={KOLOM}
          />
        </Kolom>
        <Kolom
          label="Nomor HP"
          ket="Diawali 62. Kalau diawali 08, diubah otomatis."
        >
          <input
            name="nomor"
            type="tel"
            required
            placeholder="6281234567890"
            className={KOLOM}
          />
        </Kolom>
      </FormAksi>
    </Jendela>
  );
}

export default function KirimWhatsApp({ undangan: u, tamu, alamat, batas }) {
  const [jendela, setJendela] = useState("");
  const [baca, setBaca] = useState(null);
  const [kabar, setKabar] = useState("");
  const [saring, setSaring] = useState("semua");
  const [cari, setCari] = useState("");
  const [pesan, setPesan] = useState(u.pesan_wa || pesanBawaan(u));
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
  const contoh = daftar[0]?.nama ?? "Om Hani dan Bu Andini";

  const tandai = async (t, terkirim) => {
    setTanda((lama) => ({ ...lama, [t.id]: terkirim }));
    const jawab = await tandaiTamu(t.id, terkirim).catch(() => ({
      galat: true,
    }));
    if (jawab.galat)
      setKabar(`Tanda untuk ${t.nama} belum tersimpan. Cek internet.`);
  };
  const kirim = (t) => {
    bukaWhatsApp(t.nomor, isiPesan(pesan, t.nama, alamat));
    tandai(t, true);
  };
  const pilihFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setKabar("");
    try {
      const { tamu: semua, salah } = await bacaTamu(file);
      const ada = new Set(daftar.map(kunci));
      const baru = semua.filter((t) => !ada.has(kunci(t)) && ada.add(kunci(t)));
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

  return (
    <div className="grid gap-x-14 gap-y-6 xl:grid-cols-[1.5fr_1fr]">
      <div className="flex min-w-0 flex-col gap-6">
        {!tayang && (
          <p className="rounded bg-kuning-muda px-4 py-3 text-kuning-tua max-lg:rounded-2xl">
            Undangannya belum tayang, jadi linknya belum bisa dibuka tamu.
            Daftar tamu boleh disiapkan dari sekarang.
          </p>
        )}
        <section className="rounded-lg bg-hijau-tua p-5 text-white max-lg:rounded-3xl md:p-7">
          <h2 className="text-2xl font-bold tracking-[-0.03em]">
            {daftar.length === 0
              ? "Mulai dari daftar tamu"
              : belum.length
                ? `${belum.length} tamu belum dikirimi`
                : "Semua tamu sudah dikirimi"}
          </h2>
          <p className="mt-1.5 max-w-[56ch] text-white/85">
            {daftar.length === 0
              ? "Unduh template Excel, isi nama dan nomor HP, lalu unggah di sini."
              : "Pesannya dikirim dari WhatsApp kamu sendiri, satu tamu satu pesan dengan namanya."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {belum.length > 0 && (
              <button
                type="button"
                disabled={!tayang}
                onClick={() => setJendela("urut")}
                className="inline-flex min-h-13 cursor-pointer items-center gap-2 rounded bg-white px-5 font-bold text-tinta outline-offset-3 hover:bg-kabut focus-visible:outline-3 focus-visible:outline-white disabled:opacity-60 max-lg:rounded-xl"
              >
                <Send aria-hidden="true" size={19} />
                Kirim ke {belum.length} tamu
              </button>
            )}
            <label className="inline-flex min-h-13 cursor-pointer items-center gap-2 rounded border-[1.5px] border-white px-5 font-bold outline-offset-3 focus-within:outline-3 max-lg:rounded-xl">
              <FileUp aria-hidden="true" size={19} />
              Unggah Excel
              <input
                type="file"
                accept=".xlsx,.csv"
                onChange={pilihFile}
                className="sr-only"
              />
            </label>
            <a
              href="/template-tamu-reka.xlsx"
              download
              className="inline-flex min-h-13 items-center gap-2 rounded bg-white/15 px-5 font-bold transition-colors hover:bg-white hover:text-tinta outline-offset-3 focus-visible:outline-3 focus-visible:outline-white"
            >
              <Download aria-hidden="true" size={19} />
              Unduh template
            </a>
          </div>
        </section>
        <p role="status" className="font-semibold empty:hidden">
          {kabar}
        </p>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className={JUDUL}>
              Daftar tamu
              <span className="font-normal text-redup">
                {" "}
                {daftar.length}
                {batas ? ` dari ${batas}` : ""}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setJendela("tambah")}
              className={`gap-2 ${gayaTombol("garis")}`}
            >
              <UserPlus aria-hidden="true" size={19} />
              Tambah satu
            </button>
          </div>
          {daftar.length === 0 ? (
            <Kosong>
              Belum ada tamu. Unggah Excel atau tambah satu per satu.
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
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari nama atau nomor"
                  className={`h-12 w-full rounded border-[1.5px] border-tepi bg-white pr-3 pl-11 placeholder:text-redup max-lg:rounded-full max-lg:border ${FOKUS}`}
                />
              </label>
              <div className="mb-4 flex flex-wrap gap-2">
                {[
                  ["semua", "Semua"],
                  ["belum", "Belum"],
                  ["sudah", "Sudah"],
                ].map(([id, nama]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={saring === id}
                    onClick={() => setSaring(id)}
                    className={`min-h-11 max-lg:rounded-full max-lg:border ${pilihan(saring === id)} ${FOKUS}`}
                  >
                    {nama} ({jumlah[id]})
                  </button>
                ))}
              </div>
              {hasil.length === 0 && <Kosong>Tidak ada yang cocok.</Kosong>}
              <ul className={DAFTAR}>
                {hasil.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center gap-1 border-b border-garis py-2.5 [content-visibility:auto] [contain-intrinsic-size:auto_68px]"
                  >
                    <div className="mr-auto min-w-0">
                      <p className="font-bold wrap-anywhere">{t.nama}</p>
                      <p className="text-sm text-redup tabular-nums">
                        {t.nomor}
                      </p>
                    </div>
                    <span className="max-sm:hidden">
                      <Status id={t.terkirim ? "terkirim" : "belum_kirim"} />
                    </span>
                    <button
                      type="button"
                      aria-pressed={t.terkirim}
                      aria-label={`${t.nama} sudah dikirim`}
                      title={
                        t.terkirim
                          ? "Tandai belum dikirim"
                          : "Tandai sudah dikirim"
                      }
                      onClick={() => tandai(t, !t.terkirim)}
                      className={gayaTombol("ikon")}
                    >
                      <Check
                        aria-hidden="true"
                        size={21}
                        strokeWidth={3}
                        className={t.terkirim ? "text-hijau" : "text-tepi"}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${t.nama}`}
                      title="Hapus"
                      onClick={() =>
                        window.confirm(`Hapus ${t.nama} dari daftar tamu?`) &&
                        jalankan(async () => {
                          hilangkan(t.id);
                          return hapusTamu(u.id, t.id);
                        })
                      }
                      className={gayaTombol("ikon")}
                    >
                      <Trash2
                        aria-hidden="true"
                        size={19}
                        className="text-ceri"
                      />
                    </button>
                    <button
                      type="button"
                      disabled={!tayang}
                      onClick={() => kirim(t)}
                      aria-label={`Kirim ke ${t.nama} lewat WhatsApp`}
                      title="Kirim lewat WhatsApp"
                      className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-hijau text-white active:scale-95 disabled:opacity-40 ${FOKUS}`}
                    >
                      <Send aria-hidden="true" size={18} />
                    </button>
                  </li>
                ))}
              </ul>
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
                className={`mt-3 ${gayaTombol("teks")}`}
              >
                Hapus semua tamu
              </button>
            </>
          )}
        </section>
      </div>

      <section className={`self-start ${KARTU}`}>
        <h2 className={JUDUL}>Isi pesan</h2>
        <p className="mt-1 mb-4 text-redup">
          {"{nama} dan {link} diganti otomatis untuk tiap tamu."}
        </p>
        <FormAksi aksi={simpanPesan} tombol="Simpan pesan">
          <input type="hidden" name="id" value={u.id} />
          <Kolom label="Pesan">
            <textarea
              name="pesan"
              rows={12}
              required
              maxLength={1500}
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
              className={KOLOM}
            />
          </Kolom>
          <button
            type="button"
            onClick={() => setPesan(pesanBawaan(u))}
            className={gayaTombol("teks")}
          >
            Pakai pesan bawaan
          </button>
        </FormAksi>
        <h3 className="mt-7 mb-2 font-semibold">Yang diterima tamu</h3>
        <p className="rounded-xl rounded-tl-none bg-hijau-muda p-4 text-[15px] whitespace-pre-line wrap-anywhere">
          {isiPesan(pesan, contoh, alamat)}
        </p>
      </section>

      {baca && (
        <HasilBaca
          hasil={baca}
          galat={baca.galat}
          proses={proses}
          onTutup={() => setBaca(null)}
          onSimpan={() => jalankan(() => tambahTamu(u.id, baca.tamu))}
        />
      )}
      {jendela === "tambah" && (
        <TambahSatu undangan={u.id} onTutup={() => setJendela("")} />
      )}
      {jendela === "urut" && (
        <KirimBerurutan
          antrean={belum}
          pesanUntuk={(t) => isiPesan(pesan, t.nama, alamat)}
          onKirim={kirim}
          onTutup={() => setJendela("")}
        />
      )}
    </div>
  );
}
