import "server-only";

import { cache } from "react";
import { ADMIN } from "./kontak";
import { LAGU } from "./lagu";
import { PAKET } from "./paket";
import { alamatBerkas, db } from "./supabase";
import { BINGKAI, KELOMPOK } from "./bingkai";
import { HURUF, TEMA, TEMA_GAMBAR } from "./tema";
import { AWALAN_YOUTUBE, PAKAI_YOUTUBE } from "./youtube";

// Tema, lagu, paket, dan nomor admin yang tampil di website. Disimpan sebentar
// supaya halaman cepat, lalu dibaca ulang begitu admin mengubah sesuatu.
export const TANDA_KATALOG = "katalog";
const SIMPAN = { revalidate: 600, tags: [TANDA_KATALOG] };

// Cara useMusik mengenali lagu: "yt:<id>" atau alamat file audio
export const nilaiLagu = (l) =>
  !l || (l.jenis === "youtube" && !PAKAI_YOUTUBE)
    ? undefined
    : l.jenis === "youtube"
      ? AWALAN_YOUTUBE + l.youtube_id
      : alamatBerkas("musik", l.berkas);

// Foto contoh tambahan dari admin: mempelai dan galeri
function fotoDemo(f) {
  const latar = (x) =>
    x && `url("${alamatBerkas("undangan", x.url)}") 50% ${x.y}% / cover`;
  return {
    ...((f?.wanita || f?.pria) && {
      mempelai: [latar(f.wanita) ?? null, latar(f.pria) ?? null],
    }),
    ...(f?.galeri?.length && { galeri: f.galeri.map(latar) }),
  };
}

// Isi dari database ditempel ke desain yang ada di kode. Hasilnya null kalau
// desainnya sudah tidak ada.
export function gabungTema(baris, lagu) {
  const gambar = baris.desain === "gambar";
  const desain = gambar ? TEMA_GAMBAR : TEMA.find((t) => t.id === baris.desain);
  if (!desain) return null;
  const alamatFoto = baris.foto && alamatBerkas("undangan", baris.foto);
  const alamatSampul = gambar && alamatBerkas("undangan", baris.sampul.gambar);
  const [, huruf, ukuran] = HURUF[baris.sampul?.huruf] ?? HURUF.sambung;
  return {
    ...desain,
    ...(gambar && {
      font: huruf,
      ukuranNama: ukuran,
      foto: `url("${alamatSampul}") center / cover`,
      sampul: { ...baris.sampul, alamat: alamatSampul, hurufCss: huruf },
    }),
    // Foto contoh sendiri menggantikan foto bawaan desainnya
    ...(alamatFoto && {
      foto: `url("${alamatFoto}") 50% ${baris.foto_y}% / cover`,
      fotoContoh: [{ url: alamatFoto, posisi: `50% ${baris.foto_y}%` }],
      mempelai: [null, null],
      galeri: [],
    }),
    ...fotoDemo(baris.foto_demo),
    id: baris.id,
    desain: baris.desain,
    nama: baris.nama,
    kategori: baris.kategori,
    asal: baris.asal || undefined,
    cerita: baris.cerita,
    cocok: baris.cocok,
    gelap: baris.gelap,
    aksen: baris.aksen,
    nilaiLagu: nilaiLagu(lagu) ?? desain.lagu,
  };
}

// Template RekaBooth. Bingkai dari gambar dipasang sebagai latar strip foto.
export function gabungBingkai(b) {
  const desain = BINGKAI.find((x) => x.id === b.desain);
  if (!desain && b.desain !== "gambar") return null;
  const [, font, ukuran] = HURUF[b.huruf] ?? HURUF.sambung;
  return {
    ...(desain ?? {
      kertas: `url("${alamatBerkas("undangan", b.gambar)}") center / cover`,
      sudut: "6px",
      font,
      ukuran: Math.min(ukuran, 44),
    }),
    id: b.id,
    desain: b.desain,
    nama: b.nama,
    kelompok: KELOMPOK[b.kelompok] ? b.kelompok : (desain?.kelompok ?? "ceria"),
    latar: b.latar,
    tinta: b.tinta,
  };
}

const CADANGAN = {
  tema: TEMA.map((t) => ({
    ...t,
    desain: t.id,
    nilaiLagu: t.lagu,
  })),
  paket: PAKET,
  lagu: LAGU.map((l) => ({
    id: l.id,
    judul: l.judul,
    keterangan: l.gaya,
    kelompok: "Lagu Reka",
    nilai: l.id,
  })),
};

export const ambilKatalog = cache(async () => {
  const baca = (jalur) => db(jalur, { next: SIMPAN });
  const [tema, paket, lagu, atur, bingkai] = await Promise.all([
    baca("tema?select=*&order=urutan&aktif=is.true&dihapus_pada=is.null"),
    baca("paket?select=*&order=urutan&aktif=is.true&dihapus_pada=is.null"),
    baca("lagu?select=*&order=urutan,judul&aktif=is.true"),
    baca("pengaturan?select=*"),
    baca("bingkai?select=*&order=urutan&aktif=is.true&dihapus_pada=is.null"),
  ]);
  const daftarLagu = (lagu.data ?? []).filter(nilaiLagu);
  const cariLagu = (id) => daftarLagu.find((l) => l.id === id);
  const semuaTema = (tema.data ?? [])
    .map((t) => gabungTema(t, cariLagu(t.lagu_id)))
    .filter(Boolean);
  const semuaBingkai = (bingkai.data ?? []).map(gabungBingkai).filter(Boolean);
  const p = atur.data?.[0];
  const isiLagu = daftarLagu.length
    ? daftarLagu.map((l) => ({
        id: l.id,
        judul: l.judul,
        keterangan: l.keterangan,
        kelompok: l.kelompok,
        nilai: nilaiLagu(l),
      }))
    : CADANGAN.lagu;
  return {
    tema: semuaTema.length ? semuaTema : CADANGAN.tema,
    paket: paket.data?.length ? paket.data : CADANGAN.paket,
    lagu: isiLagu,
    bingkai: semuaBingkai.length
      ? semuaBingkai
      : BINGKAI.map((b) => ({ ...b, desain: b.id })),
    laguBawaan: nilaiLagu(cariLagu(p?.lagu_bawaan_id)) ?? isiLagu[0].nilai,
    admin: p
      ? [
          { nama: p.admin1_nama, whatsapp: p.admin1_whatsapp },
          { nama: p.admin2_nama, whatsapp: p.admin2_whatsapp },
        ]
      : ADMIN,
  };
});
