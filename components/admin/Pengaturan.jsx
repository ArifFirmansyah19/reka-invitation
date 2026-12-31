import { tautanSosial } from "@/lib/sosial";
import { FormAksi, Kolom } from "./Formulir";
import { Baris, Kepala } from "./Bagian";
import PilihLagu from "./PilihLagu";
import { simpanPengaturan } from "./aksi";
import { DAFTAR, KOLOM } from "./gaya";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";

const CARA_SETUJU = [
  [
    "manual",
    "Manual",
    "Setelah lunas dan pelanggan menekan Tayangkan, admin masih harus menyetujui sekali lagi.",
  ],
  [
    "otomatis",
    "Otomatis",
    "Setelah lunas, undangan langsung aktif begitu pelanggan menekan Tayangkan.",
  ],
];

export default function Pengaturan({ atur, lagu, google }) {
  return (
    <>
      <Kepala judul="Pengaturan" />
      <FormAksi
        aksi={simpanPengaturan}
        tombol="Simpan pengaturan"
        className="max-w-3xl"
      >
        <fieldset>
          <legend className={JUDUL}>Persetujuan undangan</legend>
          <div className={`mt-3 ${DAFTAR}`}>
            {CARA_SETUJU.map(([nilai, nama, ket]) => (
              <label
                key={nilai}
                className="flex cursor-pointer gap-3.5 border-b border-garis py-3.5"
              >
                <input
                  type="radio"
                  name="persetujuan"
                  value={nilai}
                  defaultChecked={atur.persetujuan === nilai}
                  className="mt-0.5 size-5 shrink-0 accent-ceri"
                />
                <span>
                  <span className="block font-bold">{nama}</span>
                  <span className="text-redup">{ket}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <section className="mt-10 grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <h2 className={`${JUDUL} sm:col-span-2`}>
            Admin yang bisa dihubungi
          </h2>
          {[1, 2].flatMap((n) => [
            <Kolom key={`nama${n}`} label={`Nama admin ${n}`}>
              <input
                name={`admin${n}_nama`}
                required
                maxLength={30}
                defaultValue={atur[`admin${n}_nama`]}
                className={KOLOM}
              />
            </Kolom>,
            <Kolom key={`wa${n}`} label={`WhatsApp admin ${n}`}>
              <input
                name={`admin${n}_whatsapp`}
                type="tel"
                defaultValue={
                  atur[`admin${n}_whatsapp`] && `+${atur[`admin${n}_whatsapp`]}`
                }
                placeholder="0812 3456 7890"
                className={KOLOM}
              />
            </Kolom>,
          ])}
          <p className="text-sm text-redup sm:col-span-2">
            Tombol WhatsApp di website muncul setelah nomornya diisi.
          </p>
          {[
            ["instagram", "Link Instagram", "https://www.instagram.com/akunmu"],
            ["tiktok", "Link TikTok", "https://www.tiktok.com/@akunmu"],
          ].map(([nama, label, contoh]) => (
            <Kolom key={nama} label={label}>
              <input
                name={nama}
                maxLength={400}
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                defaultValue={tautanSosial(nama, atur[nama])}
                placeholder={contoh}
                className={KOLOM}
              />
            </Kolom>
          ))}
          <p className="text-sm text-redup sm:col-span-2">
            Buka profilnya, salin linknya, lalu tempel di sini. Tampil di bagian
            bawah website dan undangan tema Seulanga.
          </p>
        </section>

        <section className="mt-10 grid gap-y-4">
          <h2 className={JUDUL}>Musik dan invoice</h2>
          <Kolom label="Lagu saat website dibuka">
            <PilihLagu
              lagu={lagu.filter((l) => l.aktif || l.id === atur.lagu_bawaan_id)}
              name="lagu_bawaan_id"
              defaultValue={atur.lagu_bawaan_id ?? ""}
            />
          </Kolom>
          <Kolom
            label="Pesan tambahan di invoice"
            ket="Rekening dan QRIS diatur di menu Pembayaran. Ini cuma tambahannya."
          >
            <textarea
              name="cara_bayar"
              rows={3}
              maxLength={500}
              defaultValue={atur.cara_bayar}
              placeholder="Misalnya: bayar paling lambat 2 hari setelah pesan"
              className={KOLOM}
            />
          </Kolom>
        </section>

        <section id="google" className="mt-10 grid scroll-mt-20 gap-y-4">
          <h2 className={JUDUL}>Google Drive dan tambahan</h2>
          <Kolom
            label="Client ID Google"
            ket="Dari Google Cloud, akhirannya .apps.googleusercontent.com. Ini bukan rahasia. Jangan pernah menempel Client secret di sini."
          >
            <input
              name="google_client_id"
              maxLength={200}
              autoComplete="off"
              spellCheck={false}
              defaultValue={atur.google_client_id}
              placeholder="1234567890-abcdef.apps.googleusercontent.com"
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Harga RekaBooth per template"
            ket="Dikali jumlah template yang dipilih. Untuk undangan yang paketnya belum termasuk RekaBooth. Pesanan lama tetap memakai harga lama."
          >
            <input
              name="harga_booth"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={atur.harga_booth}
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Harga RekaVoice"
            ket="Untuk semua undangan yang mau menerima pesan suara tamu."
          >
            <input
              name="harga_suara"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={atur.harga_suara}
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Harga GaleryManten"
            ket="Kode QR untuk mengumpulkan foto dari HP tamu, sekali bayar untuk satu undangan."
          >
            <input
              name="harga_galeri"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={atur.harga_galeri}
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Harga blast langsung per pesan"
            ket="Baru tampil sebagai keterangan di WA Blast, belum bisa dipesan. Tarif WhatsApp resmi sekitar Rp651 per pesan setelah PPN."
          >
            <input
              name="harga_blast"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={atur.harga_blast}
              className={KOLOM}
            />
          </Kolom>
        </section>
      </FormAksi>

      <section className="mt-12 max-w-3xl">
        <h2 className={`${JUDUL} mb-3`}>Sambungan</h2>
        <dl className={DAFTAR}>
          <Baris nama="Masuk dengan Google">
            {google ? "Aktif" : "Belum aktif"}
          </Baris>
          <Baris nama="Google Drive">
            {atur.google_client_id ? "Aktif" : "Belum aktif"}
          </Baris>
          <Baris nama="Pembayaran otomatis">
            Belum disambungkan. Bukti bayar dicek admin di halaman Pembayaran.
          </Baris>
        </dl>
      </section>
    </>
  );
}
