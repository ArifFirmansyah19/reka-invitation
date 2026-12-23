"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import FotoBooth from "@/components/booth/FotoBooth";
import PilihKelompok from "@/components/booth/PilihKelompok";
import UbahTulisan from "@/components/booth/UbahTulisan";
import { FOKUS, TAUTAN, pilihan } from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { pasangTulisan } from "@/lib/susunan";
import { rapikanNama, siapkanGoogle, simpanKeDrive } from "@/lib/drive";
import { Kepala } from "./Bagian";
import { Kolom } from "./Formulir";
import { KOLOM } from "./gaya";

const LAIN = "lain";
const KARTU =
  "rounded-2xl bg-white p-4 lg:rounded lg:border lg:border-garis lg:p-5";

function PetunjukDrive({ pemilik }) {
  return (
    <div className="rounded bg-[#FFF1CC] p-4 text-[#6B4700] max-lg:rounded-2xl">
      <p className="font-bold">Google Drive belum disambungkan</p>
      <p className="mt-1">
        {pemilik ? (
          <>
            Isi kode Google di{" "}
            <Link
              href="/admin/pengaturan#google"
              className="font-bold underline underline-offset-4"
            >
              Pengaturan
            </Link>
            . Sementara itu, fotonya bisa diunduh.
          </>
        ) : (
          "Minta admin utama menyambungkannya di Pengaturan. Sementara itu, fotonya bisa diunduh."
        )}
      </p>
    </div>
  );
}

export default function CobaBooth({ bingkai, awal, acara, clientId, pemilik }) {
  const [idBingkai, setIdBingkai] = useState(
    bingkai.some((b) => b.id === awal) ? awal : bingkai[0].id,
  );
  const [tulisan, setTulisan] = useState({});
  const asli = bingkai.find((b) => b.id === idBingkai);
  const desain = useMemo(
    () => pasangTulisan([asli], tulisan)[0],
    [asli, tulisan],
  );
  const [idAcara, setIdAcara] = useState(acara[0]?.id ?? LAIN);
  const [acaraLain, setAcaraLain] = useState({ nama: "", tanggal: "" });
  const [sibuk, setSibuk] = useState(false);
  const [tersimpan, setTersimpan] = useState([]);
  const terpilih = acara.find((a) => a.id === idAcara);
  const judul = terpilih ? terpilih.judul : acaraLain.nama.trim();
  const tanggal = terpilih ? terpilih.tanggal : acaraLain.tanggal;
  const [satu, dua] = judul.split(" & ");
  const folder = rapikanNama(terpilih ? terpilih.folder : acaraLain.nama);

  useEffect(() => {
    if (clientId) siapkanGoogle().catch(() => {});
  }, [clientId]);

  const simpan = async (nama, foto) => {
    await siapkanGoogle();
    const hasil = await simpanKeDrive({ clientId, acara: folder, nama, foto });
    setTersimpan((lama) => [hasil, ...lama]);
    return `${hasil.nama} masuk ke folder ${folder}.`;
  };

  return (
    <>
      <Kepala judul="Coba RekaBooth">
        Pilih template, tekan Coba sekarang, jepret, lalu simpan ke Google Drive
        kamu.
      </Kepala>
      <div className="grid items-start gap-4 lg:grid-cols-[1.25fr_1fr] lg:gap-8">
        <FotoBooth
          desain={desain}
          judul={
            dua ? `${tulisan.wanita || satu} & ${tulisan.pria || dua}` : judul
          }
          tanggal={tanggal}
          halangan={folder ? "" : "Isi nama acaranya dulu."}
          onSimpan={clientId ? simpan : undefined}
          onSibuk={setSibuk}
        />
        <div className="flex min-w-0 flex-col gap-4">
          <section className={`grid gap-4 ${KARTU}`}>
            <Kolom
              label="Acara"
              ket={folder ? `Folder di Drive: ${folder}` : undefined}
            >
              <select
                value={idAcara}
                disabled={sibuk}
                onChange={(e) => setIdAcara(e.target.value)}
                className={KOLOM}
              >
                {acara.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.folder}
                  </option>
                ))}
                <option value={LAIN}>Acara lain</option>
              </select>
            </Kolom>
            {!terpilih && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Kolom label="Nama acara">
                  <input
                    value={acaraLain.nama}
                    maxLength={60}
                    onChange={(e) =>
                      setAcaraLain((lama) => ({
                        ...lama,
                        nama: e.target.value,
                      }))
                    }
                    placeholder="Pernikahan Naya dan Raka"
                    className={KOLOM}
                  />
                </Kolom>
                <Kolom label="Tanggal">
                  <input
                    type="date"
                    value={acaraLain.tanggal}
                    onChange={(e) =>
                      setAcaraLain((lama) => ({
                        ...lama,
                        tanggal: e.target.value,
                      }))
                    }
                    className={KOLOM}
                  />
                </Kolom>
              </div>
            )}
            <div className="min-w-0">
              <p className="mb-2 font-semibold">Template</p>
              <PilihKelompok
                semua={bingkai}
                dipilih={desain.kelompok}
                terkunci={sibuk}
                onPilih={(k) =>
                  setIdBingkai(bingkai.find((b) => b.kelompok === k).id)
                }
                className="-mx-4 mb-3 px-4 lg:mx-0 lg:flex-wrap lg:px-0"
              />
              <div
                role="group"
                aria-label="Pilih template"
                className="flex flex-wrap gap-2"
              >
                {bingkai
                  .filter((b) => b.kelompok === desain.kelompok)
                  .map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={b.id === idBingkai}
                      disabled={sibuk}
                      onClick={() => setIdBingkai(b.id)}
                      className={`min-h-11 max-lg:rounded-full max-lg:border ${pilihan(b.id === idBingkai)} ${FOKUS}`}
                    >
                      {b.nama}
                    </button>
                  ))}
              </div>
            </div>
          </section>

          <details className={KARTU}>
            <summary className={`cursor-pointer font-semibold ${FOKUS}`}>
              Ubah nama dan tulisan
            </summary>
            <div className="mt-4">
              {/* Tanggal contoh dipakai kalau acaranya belum punya tanggal */}
              <UbahTulisan
                key={asli.id}
                semua={[asli]}
                pasangan={{
                  wanita: dua ? satu : CONTOH.wanita.panggilan,
                  pria: dua ?? CONTOH.pria.panggilan,
                  tanggal: tanggal || CONTOH.tanggal,
                }}
                nilai={tulisan}
                onUbah={setTulisan}
                denganNama={Boolean(dua)}
                denganContoh={false}
              />
            </div>
          </details>

          {!clientId && <PetunjukDrive pemilik={pemilik} />}

          {tersimpan.length > 0 && (
            <section className={KARTU}>
              <h2 className="mb-1 text-xl font-bold tracking-[-0.02em]">
                Baru disimpan
              </h2>
              <ul>
                {tersimpan.map((t, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-4 border-b border-garis py-2 last:border-0"
                  >
                    <span className="min-w-0 font-semibold wrap-anywhere">
                      {t.nama}
                    </span>
                    <a
                      href={t.folder}
                      target="_blank"
                      rel="noreferrer"
                      className={`shrink-0 ${TAUTAN} ${FOKUS}`}
                    >
                      Buka folder
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
