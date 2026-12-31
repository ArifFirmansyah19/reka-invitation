import "server-only";

import {
  FOTO_ISI,
  acaraSiap,
  busanaSiap,
  rapikanAmplop,
  rapikanTambahan,
} from "./isian";
import { gabungTema } from "./katalog";
import { tulisKeluarga } from "./keluarga";
import { besarAwal } from "./nama";
import { warnai } from "./palet";
import { alamatBerkas } from "./supabase";
import { TANGGAL_CONTOH, TANGGAL_KOSONG } from "./tanggal";

export const latarFoto = (foto, bawaan = 30) =>
  FOTO_ISI.test(foto?.url)
    ? `url("${alamatBerkas("undangan", foto.url)}") 50% ${foto.y ?? bawaan}% / cover`
    : null;

// Undangan yang disimpan sebelum ada aturan huruf besar ikut dirapikan di sini
const orang = (siapa, panggilan, isi) => ({
  panggilan: besarAwal(panggilan),
  lengkap: besarAwal(isi?.lengkap || panggilan),
  keluarga: isi?.ortu ? tulisKeluarga(siapa, isi.ortu) : (isi?.keluarga ?? ""),
});

// Mengubah satu baris undangan dari database menjadi bahan komponen Undangan.
// Hasilnya null kalau desain temanya sudah tidak ada di kode.
export function susunUndangan(baris) {
  const isi = baris.isi ?? {};
  const asli = gabungTema(baris.tema, baris.lagu);
  if (!asli) return null;
  const desain = warnai(asli, isi.warna);
  const foto = isi.foto ?? {};
  const { instagram, ...tambahan } = rapikanTambahan(isi);
  const utama = latarFoto(foto.utama);
  const galeri = (foto.galeri ?? []).map((f) => latarFoto(f)).filter(Boolean);
  const keSampul = (f) => ({
    url: alamatBerkas("undangan", f.url),
    posisi: `50% ${f.y ?? 30}%`,
  });
  // Foto contoh hanya boleh muncul selama pasangan belum mengunggah fotonya
  const tema = utama
    ? {
        ...desain,
        foto: utama,
        mempelai: [latarFoto(foto.wanita), latarFoto(foto.pria)],
        galeri,
        fotoSampul: [foto.utama, foto.galeri?.[0] ?? foto.utama].map(keSampul),
      }
    : {
        ...desain,
        mempelai: [
          latarFoto(foto.wanita) ?? desain.mempelai?.[0] ?? null,
          latarFoto(foto.pria) ?? desain.mempelai?.[1] ?? null,
        ],
        ...(galeri.length && { galeri }),
      };
  const acara = acaraSiap(isi.acara);
  return {
    tema,
    contohFoto: !utama,
    data: {
      tanggal:
        baris.tanggal_acara === TANGGAL_KOSONG
          ? TANGGAL_CONTOH
          : baris.tanggal_acara,
      zona: isi.zona ?? "WIB",
      wanita: {
        ...orang("wanita", baris.wanita, isi.wanita),
        instagram: instagram.wanita,
      },
      pria: {
        ...orang("pria", baris.pria, isi.pria),
        instagram: instagram.pria,
      },
      ...tambahan,
      busana: busanaSiap(tambahan.busana),
      acara: acara.length
        ? acara
        : [{ nama: "Acara", mulai: "08.00", selesai: "10.00" }],
      tempat: {
        nama: isi.tempat?.nama || "Tempat belum diisi",
        alamat: isi.tempat?.alamat ?? "",
        peta: isi.tempat?.peta ?? "",
      },
      cerita: isi.cerita ?? [],
      amplop: rapikanAmplop(isi.amplop).map((a) =>
        a.gambar ? { ...a, gambar: alamatBerkas("undangan", a.gambar) } : a,
      ),
      ucapan: baris.ucapan ?? [],
    },
  };
}
