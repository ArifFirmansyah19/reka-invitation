"use client";

import Link from "next/link";
import { House, PencilLine } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";
import { TAUTAN, TAUTAN_TEKS, FOKUS } from "@/components/landing/gaya";
import { Lambang } from "@/components/landing/Logo";
import AjakanPasang, { TombolKembali } from "./AjakanPasang";
import FotoBooth from "./FotoBooth";
import { kirimFoto } from "@/lib/kirimFoto";
import { pasangTulisan } from "@/lib/susunan";
import PilihTampilan from "./PilihTampilan";
import UbahTulisan from "./UbahTulisan";

// semua berisi template yang boleh dipilih tamu. tulisan: nama dan kata-kata
// buatan pemilik. demo: foto tidak dikirim, dan tulisannya boleh dicoba diubah.
// kembali: halaman RekaBooth milik pasangan yang sedang mencoba dengan datanya
// sendiri, terpasang kalau RekaBooth-nya sudah masuk ke undangan.
export default function BoothTamu({
  semua: bawaan,
  tulisan: tulisanAwal,
  awal,
  wanita,
  pria,
  tanggal,
  slug,
  tamu,
  alamatKirim,
  demo = false,
  kembali,
  terpasang,
}) {
  const [id, setId] = useState(awal);
  const [sibuk, setSibuk] = useState(false);
  const [tulisan, setTulisan] = useState(tulisanAwal ?? {});
  const [mengubah, setMengubah] = useState(false);
  const semua = useMemo(
    () => pasangTulisan(bawaan, tulisan),
    [bawaan, tulisan],
  );
  const pasangan = {
    wanita: tulisan.wanita || wanita,
    pria: tulisan.pria || pria,
    tanggal,
  };
  const desain = semua.find((b) => b.id === id) ?? semua[0];
  const simpan = async (nama, foto) => {
    if (demo)
      return `Di acara asli, foto ini masuk ke Google Drive pengantin dengan nama ${nama}. Karena ini contoh, unduh saja fotonya.`;
    return kirimFoto({ alamat: alamatKirim, slug, nama, foto, wanita, pria });
  };
  return (
    <div
      className="min-h-dvh transition-colors duration-700 lg:min-h-[calc(100dvh+1px)]"
      style={{ background: desain.latar }}
    >
      <main className="mx-auto max-w-xl px-4 pt-7 pb-14 lg:max-w-[1240px] lg:px-10 lg:pt-6 lg:pb-8">
        <FotoBooth
          kepala={
            <>
              {kembali && <TombolKembali href={kembali} className="mb-5" />}
              {demo && !kembali && (
                <Link href="/" className={`mb-5 ${TAUTAN} ${FOKUS}`}>
                  <House aria-hidden="true" size={18} />
                  Home
                </Link>
              )}
              <h1 className="text-[52px] leading-none lg:text-7xl font-extrabold tracking-[-0.055em]">
                RekaBooth
              </h1>
              <p className="mt-2 mb-5 text-lg font-medium text-pretty">
                Foto bareng di pernikahan {wanita} dan {pria}.
              </p>
              {demo && (
                <p className="mb-5 text-[15px]">
                  Ini contoh. Fotomu tetap di HP kamu dan tidak dikirim ke mana
                  pun.{" "}
                  {!kembali && (
                    <Link href="/#booth" className={`${TAUTAN_TEKS} ${FOKUS}`}>
                      Tentang RekaBooth
                    </Link>
                  )}
                </p>
              )}
            </>
          }
          desain={desain}
          judul={`${pasangan.wanita} & ${pasangan.pria}`}
          tanggal={tanggal}
          namaAwal={tamu}
          onSimpan={simpan}
          onSibuk={setSibuk}
          pemilih={
            semua.length > 1 && (
              <PilihTampilan
                semua={semua}
                dipilih={desain.id}
                pasangan={pasangan}
                terkunci={sibuk}
                onPilih={setId}
              />
            )
          }
          pengubah={
            demo &&
            !kembali && (
              <section className="rounded-2xl bg-white p-4">
                <button
                  type="button"
                  aria-expanded={mengubah}
                  onClick={() => setMengubah(!mengubah)}
                  className={`w-full gap-2 ${gayaTombol("teks")}`}
                >
                  <PencilLine aria-hidden="true" size={19} />
                  {mengubah ? "Selesai mengubah" : "Ubah nama dan tulisan"}
                </button>
                <AnimatePresence initial={false}>
                  {mengubah && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.3, 0, 0.1, 1] }}
                      className="-mx-4 overflow-hidden px-4"
                    >
                      <div className="pt-4 pb-1">
                        <UbahTulisan
                          key={desain.id}
                          semua={[bawaan.find((b) => b.id === desain.id)]}
                          pasangan={{ wanita, pria, tanggal }}
                          nilai={tulisan}
                          onUbah={setTulisan}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            )
          }
        />
        {kembali && (
          <div className="mx-auto mt-8 max-w-xl">
            <AjakanPasang
              href={
                terpasang
                  ? kembali
                  : `${kembali}?pilih=${encodeURIComponent(desain.id)}`
              }
              terpasang={terpasang}
              tombol={`Pakai template ${desain.nama}`}
            >
              Di acara nanti, foto tamu langsung masuk ke Google Drive kamu.
            </AjakanPasang>
          </div>
        )}
        <p className="mt-10 flex items-center justify-center gap-2 font-semibold">
          <Lambang className="size-7" />
          Dibuat dengan Reka
        </p>
      </main>
    </div>
  );
}
