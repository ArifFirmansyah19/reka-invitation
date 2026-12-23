import "server-only";

import { gabungTema } from "./katalog";
import { alamatBerkas } from "./supabase";

const latar = (foto, bawaan = 30) =>
  foto?.url
    ? `url("${alamatBerkas("undangan", foto.url)}") 50% ${foto.y ?? bawaan}% / cover`
    : null;

const orang = (panggilan, isi) => ({
  panggilan,
  lengkap: isi?.lengkap || panggilan,
  keluarga: isi?.keluarga ?? "",
});

// Mengubah satu baris undangan dari database menjadi bahan komponen Undangan.
// Hasilnya null kalau desain temanya sudah tidak ada di kode.
export function susunUndangan(baris) {
  const isi = baris.isi ?? {};
  const desain = gabungTema(baris.tema, baris.lagu);
  if (!desain) return null;
  const foto = isi.foto ?? {};
  const utama = latar(foto.utama);
  const galeri = (foto.galeri ?? []).map((f) => latar(f)).filter(Boolean);
  const keSampul = (f) => ({
    url: alamatBerkas("undangan", f.url),
    posisi: `50% ${f.y ?? 30}%`,
  });
  // Foto contoh hanya boleh muncul selama pasangan belum mengunggah fotonya
  const tema = utama
    ? {
        ...desain,
        foto: utama,
        mempelai: [latar(foto.wanita), latar(foto.pria)],
        galeri,
        fotoSampul: [foto.utama, foto.galeri?.[0] ?? foto.utama].map(keSampul),
      }
    : desain;
  return {
    tema,
    contohFoto: !utama,
    data: {
      tanggal: baris.tanggal_acara,
      zona: isi.zona ?? "WIB",
      wanita: orang(baris.wanita, isi.wanita),
      pria: orang(baris.pria, isi.pria),
      acara: isi.acara?.length
        ? isi.acara
        : [{ nama: "Acara", mulai: "08.00", selesai: "10.00" }],
      tempat: {
        nama: isi.tempat?.nama || "Tempat belum diisi",
        alamat: isi.tempat?.alamat ?? "",
      },
      cerita: isi.cerita ?? [],
      amplop: isi.amplop?.nomor ? isi.amplop : null,
      ucapan: baris.ucapan ?? [],
    },
  };
}
