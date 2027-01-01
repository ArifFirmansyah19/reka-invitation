import { besarAwal } from "./nama";
import { CONTOH } from "./contoh";
import { acaraSiap, busanaSiap, rapikanIsi } from "./isian";
import { warnai } from "./palet";
import { bagianTerisi, dinyalakan, disembunyikan } from "./susun";

const { tanggal, wanita, pria, ucapan, ...umum } = CONTOH;
const tanpaPanggilan = ({ lengkap, keluarga, instagram }) => ({
  lengkap,
  keluarga,
  instagram,
});

// Isian awal halaman coba. Bentuknya sama dengan satu baris tabel undangan.
export const AWAL_COBA = {
  wanita: wanita.panggilan,
  pria: pria.panggilan,
  tanggal_acara: tanggal,
  isi: {
    ...umum,
    wanita: tanpaPanggilan(wanita),
    pria: tanpaPanggilan(pria),
    zona: "WIB",
    foto: { galeri: [] },
  },
};

const latar = (f) => f && `url("${f.url}") 50% ${f.y}% / cover`;
const keSampul = (f) => ({ url: f.url, posisi: `50% ${f.y}%` });

// Isi contoh memakai nama pasangannya sendiri
const pakaiNama = (nilai, nama) =>
  typeof nilai === "string"
    ? nilai
        .replace(/Naya( Prameswari)?/g, () => nama.wanita)
        .replace(/Raka( Aditama)?/g, () => nama.pria)
    : Array.isArray(nilai)
      ? nilai.map((x) => pakaiNama(x, nama))
      : nilai && typeof nilai === "object"
        ? Object.fromEntries(
            Object.entries(nilai).map(([k, v]) => [k, pakaiNama(v, nama)]),
          )
        : nilai;

// Bagian yang sudah dinyalakan tapi belum diisi. Di pratinjau memakai contoh,
// di undangan yang dibuka tamu tetap tidak ada.
export function masihContoh(isi, susunan) {
  const ada = bagianTerisi(isi, susunan);
  return Object.keys(ada).filter(
    (id) =>
      !ada[id] && dinyalakan(isi.susun, id) && !disembunyikan(isi.susun, id),
  );
}
const KUNCI = { hadiah: "amplop" };

// Seperti susunUndangan, tapi untuk isian yang hanya ada di browser. Fotonya
// alamat sementara (blob:), jadi tidak lewat pemeriksa foto.
export function susunCoba(baris, asli, batasFoto) {
  const isi = rapikanIsi(baris.isi, batasFoto);
  const desain = warnai(asli, isi.warna);
  const { utama, wanita: fotoWanita, pria: fotoPria, galeri } = baris.isi.foto;
  const nama = {
    wanita: besarAwal(baris.wanita.trim()) || wanita.panggilan,
    pria: besarAwal(baris.pria.trim()) || pria.panggilan,
  };
  const orang = (siapa) => ({
    panggilan: nama[siapa],
    ...isi[siapa],
    lengkap: isi[siapa].lengkap || nama[siapa],
  });
  const acara = acaraSiap(isi.acara);
  const amplop = baris.isi.amplop.filter((a) => a.nomor?.trim() || a.gambar);
  const contoh = Object.fromEntries(
    masihContoh({ ...isi, amplop }, asli.susunan).map((id) => {
      const kunci = KUNCI[id] ?? id;
      return [kunci, pakaiNama(CONTOH[kunci], nama)];
    }),
  );
  return {
    // Foto yang sudah diunggah langsung terlihat, walaupun foto sampulnya
    // belum ada. Contohnya hanya mengisi yang masih kosong.
    tema: utama
      ? {
          ...desain,
          foto: latar(utama),
          mempelai: [latar(fotoWanita) ?? null, latar(fotoPria) ?? null],
          galeri: galeri.map(latar),
          fotoSampul: [utama, galeri[0] ?? utama].map(keSampul),
        }
      : {
          ...desain,
          mempelai: [
            latar(fotoWanita) ?? desain.mempelai?.[0] ?? null,
            latar(fotoPria) ?? desain.mempelai?.[1] ?? null,
          ],
          ...(galeri.length && { galeri: galeri.map(latar) }),
        },
    data: {
      ...isi,
      busana: busanaSiap(isi.busana),
      tanggal: baris.tanggal_acara || tanggal,
      wanita: orang("wanita"),
      pria: orang("pria"),
      acara: acara.length ? acara : CONTOH.acara,
      tempat: {
        nama: isi.tempat.nama || "Tempat belum diisi",
        alamat: isi.tempat.alamat,
        peta: isi.tempat.peta,
      },
      amplop,
      ucapan,
      ...contoh,
    },
  };
}
