"use client";

import { Lambang } from "@/components/landing/Logo";
import FotoBooth from "./FotoBooth";

const GALAT = {
  penuh:
    "Google Drive pengantinnya penuh. Unduh dulu fotonya, lalu kirim langsung ke mereka.",
  sibuk: "Sedang ramai yang menyimpan foto. Tunggu satu menit, lalu coba lagi.",
  batas: "Tempat fotonya sudah penuh. Fotomu tetap bisa diunduh.",
  tidak_ada: "RekaBooth ini sudah ditutup. Fotomu tetap bisa diunduh.",
  putus: "Google Drive pengantinnya terputus. Fotomu tetap bisa diunduh.",
  besar: "Fotonya terlalu besar. Coba jepret lagi.",
};

// demo berisi pilihan template dan keterangan. Kalau diisi, foto tidak dikirim.
export default function BoothTamu({
  desain,
  wanita,
  pria,
  tanggal,
  slug,
  tamu,
  alamatKirim,
  demo,
  onSibuk,
}) {
  const simpan = async (nama, foto) => {
    if (demo)
      return `Di acara asli, foto ini masuk ke Google Drive pengantin dengan nama ${nama}. Karena ini contoh, unduh saja fotonya.`;
    let hasil;
    try {
      const res = await fetch(
        `${alamatKirim}?${new URLSearchParams({ slug, nama })}`,
        {
          method: "POST",
          headers: { "Content-Type": "image/jpeg" },
          body: foto,
        },
      );
      hasil = await res.json();
    } catch {
      throw new Error("Belum tersimpan. Cek internet, lalu coba lagi.");
    }
    if (hasil.kode !== "ok")
      throw new Error(
        GALAT[hasil.kode] ??
          "Belum tersimpan. Coba lagi, atau unduh dulu fotonya.",
      );
    return `Terkirim ke ${wanita} dan ${pria} dengan nama ${hasil.nama.replace(/\.jpg$/, "")}.`;
  };
  return (
    <div className="min-h-dvh" style={{ background: desain.latar }}>
      <main className="mx-auto max-w-xl px-4 pt-7 pb-14">
        <h1 className="text-[52px] leading-none font-extrabold tracking-[-0.055em]">
          RekaBooth
        </h1>
        <p className="mt-2 mb-5 text-lg font-medium text-pretty">
          Foto bareng di pernikahan {wanita} dan {pria}. Tulis namamu, bergaya,
          lalu simpan.
        </p>
        {demo}
        <FotoBooth
          desain={desain}
          judul={`${wanita} & ${pria}`}
          tanggal={tanggal}
          namaAwal={tamu}
          onSimpan={simpan}
          onSibuk={onSibuk}
        />
        <p className="mt-10 flex items-center justify-center gap-2 font-semibold">
          <Lambang className="size-7" />
          Dibuat dengan Reka
        </p>
      </main>
    </div>
  );
}
