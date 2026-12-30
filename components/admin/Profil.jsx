"use client";

import { Camera, Trash2 } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { kirimKodeSah, sahkanNomor, ubahNomor } from "@/components/akun/aksi";
import { FOKUS } from "@/components/landing/gaya";
import { Kepala } from "./Bagian";
import { FormAksi, Kolom } from "./Formulir";
import FotoProfil from "./FotoProfil";
import { simpanProfil, ubahSandi } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";
import { unggahFoto } from "./unggah";

const JUDUL = "mb-4 text-xl font-bold tracking-[-0.02em]";

const NAMA_PERAN = { pemilik: "Admin utama, ", pengelola: "Admin tambahan, " };

function FormSandi({ email }) {
  // Kunci baru mengosongkan isian setelah kata sandi berhasil diganti
  const [kunci, setKunci] = useState(0);
  const [terlihat, setTerlihat] = useState(false);
  const jenis = terlihat ? "text" : "password";
  return (
    <FormAksi
      aksi={ubahSandi}
      tombol="Ganti kata sandi"
      onBerhasil={() => setKunci((n) => n + 1)}
    >
      <input
        type="text"
        name="email"
        autoComplete="username"
        defaultValue={email}
        readOnly
        hidden
      />
      <div key={kunci} className="grid gap-4">
        <Kolom label="Kata sandi lama">
          <input
            name="lama"
            type={jenis}
            required
            autoComplete="current-password"
            className={KOLOM}
          />
        </Kolom>
        <Kolom label="Kata sandi baru" ket="Minimal 8 karakter.">
          <input
            name="baru"
            type={jenis}
            required
            minLength={8}
            autoComplete="new-password"
            className={KOLOM}
          />
        </Kolom>
        <Kolom label="Ulangi kata sandi baru">
          <input
            name="ulang"
            type={jenis}
            required
            minLength={8}
            autoComplete="new-password"
            className={KOLOM}
          />
        </Kolom>
      </div>
      <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={terlihat}
          onChange={(e) => setTerlihat(e.target.checked)}
          className="size-5 accent-ceri"
        />
        Tampilkan kata sandi
      </label>
    </FormAksi>
  );
}

// Nomornya bisa dipakai masuk. Setelah diverifikasi, bisa juga dipakai menerima
// kode kalau lupa kata sandi.
function NomorWa({ nomor, sah, waSiap, admin }) {
  const [kirim, kirimKode, mengirim] = useActionState(kirimKodeSah, {});
  return (
    <>
      <FormAksi aksi={ubahNomor} tombol="Simpan nomor">
        <Kolom
          label="Nomor"
          ket={
            sah
              ? "Sudah terverifikasi."
              : "Bisa dipakai untuk masuk, dan supaya admin mudah menghubungimu."
          }
        >
          <input
            name="whatsapp"
            type="tel"
            required
            maxLength={30}
            autoComplete="tel"
            placeholder="0812 3456 7890"
            defaultValue={nomor && `+${nomor}`}
            className={KOLOM}
          />
        </Kolom>
      </FormAksi>
      {waSiap && nomor && !sah && !admin && (
        <div className="mt-6 rounded-xl bg-white p-4 lg:bg-kabut">
          <p>
            Verifikasi nomormu supaya bisa menerima kode saat lupa kata sandi.
          </p>
          {kirim.terkirim ? (
            <div className="mt-4">
              <FormAksi aksi={sahkanNomor} tombol="Verifikasi">
                <Kolom label="Kode dari WhatsApp">
                  <input
                    name="kode"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    className={KOLOM}
                  />
                </Kolom>
              </FormAksi>
            </div>
          ) : (
            <button
              type="button"
              disabled={mengirim}
              onClick={() => startTransition(() => kirimKode())}
              className={`mt-3 ${gayaTombol("garis")}`}
            >
              {mengirim ? "Mengirim" : "Kirim kode"}
            </button>
          )}
          {kirim.galat && (
            <p role="alert" className="mt-3 font-semibold text-ceri">
              {kirim.galat}
            </p>
          )}
        </div>
      )}
    </>
  );
}

export default function Profil({ pengguna, berkas, waSiap }) {
  const [foto, setFoto] = useState({ berkas, tampil: pengguna.foto });
  const [kabar, setKabar] = useState("");
  const [proses, setProses] = useState(false);

  const pilih = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setProses(true);
    setKabar("Mengunggah foto.");
    try {
      setFoto(await unggahFoto("profil", file));
      setKabar("Foto siap. Tekan Simpan profil.");
    } catch (galat) {
      setKabar(galat.message);
    }
    setProses(false);
  };

  return (
    <>
      <Kepala judul="Profil saya">
        {NAMA_PERAN[pengguna.peran]}
        {pengguna.email}
      </Kepala>
      <div className="grid max-w-4xl gap-x-16 gap-y-12 lg:grid-cols-2">
        <section>
          <h2 className={JUDUL}>Nama dan foto</h2>
          <FormAksi
            aksi={simpanProfil}
            tombol="Simpan profil"
            terkunci={proses}
            onBerhasil={() => setKabar("")}
          >
            <input type="hidden" name="foto" value={foto.berkas ?? ""} />
            <div className="mb-5 flex items-center gap-5">
              <label
                className={`relative shrink-0 cursor-pointer rounded-full outline-offset-3 transition-transform focus-within:outline-3 focus-within:outline-ceri active:scale-[0.97] ${proses ? "opacity-60" : ""}`}
              >
                <FotoProfil
                  pengguna={{ ...pengguna, foto: foto.tampil }}
                  className="size-26 text-4xl"
                />
                <span className="absolute right-0 bottom-0 grid size-10 place-items-center rounded-full bg-ceri text-white ring-3 ring-kabut lg:ring-white">
                  <Camera aria-hidden="true" size={20} />
                </span>
                <span className="sr-only">
                  {foto.berkas ? "Ganti foto profil" : "Unggah foto profil"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={proses}
                  onChange={pilih}
                  className="sr-only"
                />
              </label>
              <div className="flex flex-col items-start gap-2">
                <p className="text-redup">
                  Tekan fotonya untuk {foto.berkas ? "mengganti" : "mengunggah"}
                  .
                </p>
                {foto.berkas && (
                  <button
                    type="button"
                    disabled={proses}
                    onClick={() => {
                      setFoto({});
                      setKabar("Tekan Simpan profil untuk menghapus foto.");
                    }}
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 font-semibold active:bg-ceri-muda disabled:opacity-60 lg:bg-kabut ${FOKUS}`}
                  >
                    <Trash2 aria-hidden="true" size={18} />
                    Hapus foto
                  </button>
                )}
              </div>
            </div>
            <p role="status" className="mb-3 empty:hidden">
              {kabar}
            </p>
            <Kolom label="Nama">
              <input
                name="nama"
                required
                maxLength={60}
                autoComplete="name"
                defaultValue={pengguna.nama}
                className={KOLOM}
              />
            </Kolom>
          </FormAksi>
        </section>
        <section>
          <h2 className={JUDUL}>Kata sandi</h2>
          {pengguna.tanpaSandi ? (
            <>
              <p className="mb-4 max-w-[44ch] text-pretty text-redup">
                Kamu masuk pakai Google, jadi tidak perlu kata sandi. Mau bisa
                masuk pakai email juga? Buat lewat kode yang kami kirim ke
                emailmu.
              </p>
              <Link href="/forgot-password" className={gayaTombol("garis")}>
                Buat kata sandi
              </Link>
            </>
          ) : (
            <FormSandi email={pengguna.email} />
          )}
        </section>
        <section>
          <h2 className={JUDUL}>WhatsApp</h2>
          <NomorWa
            nomor={pengguna.whatsapp}
            sah={pengguna.waSah}
            waSiap={waSiap}
            admin={pengguna.peran !== "pengguna"}
          />
        </section>
      </div>
    </>
  );
}
