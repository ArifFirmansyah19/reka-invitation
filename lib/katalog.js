import "server-only";

import { cache } from "react";
import { tautanSosial } from "./sosial";
import { logoBank } from "./bank";
import { ADMIN } from "./kontak";
import { LAGU } from "./lagu";
import { promoJalan, tarif } from "./harga";
import { PAKET } from "./paket";
import { SITUS_TAMU, alamatBerkas, db } from "./supabase";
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
    paket_id: baris.paket_id,
    siap: desain.siap !== false && baris.siap !== false,
    asal: baris.asal || undefined,
    cerita: baris.cerita,
    cocok: baris.cocok,
    gelap: baris.gelap,
    aksen: baris.aksen,
    nilaiLagu: nilaiLagu(lagu) ?? desain.lagu,
  };
}

// Tema lengkap untuk pratinjau di editor, termasuk tema undangan ini walaupun
// sudah tidak dijual
export function desainPilihan(daftar, u) {
  const siap = daftar.filter((t) => t.siap);
  if (siap.some((t) => t.id === u.tema_id)) return siap;
  const sendiri = u.tema && gabungTema(u.tema, u.lagu);
  return sendiri ? [...siap, sendiri] : siap;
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

// Bank tambahan dikenali dari namanya, lihat logoBank(). Yang belum berlogo
// diisi kosong supaya tidak memakai logo bank lain yang namanya mirip.
const alamatLogo = (logo, tambah) => {
  const alamat = (berkas) => berkas && alamatBerkas("undangan", berkas);
  return Object.fromEntries([
    ...Object.entries(logo).map(([id, berkas]) => [id, alamat(berkas)]),
    ...tambah.map((b) => [b.nama.toLowerCase(), alamat(logo[b.id] ?? "")]),
  ]);
};

// Kontak Reka di bagian bawah undangan. Yang belum diisi tidak ditampilkan.
export const ambilKontak = cache(async () => {
  const { data } = await db("pengaturan?select=*", { next: SIMPAN });
  const p = data?.[0] ?? {};
  const bank = p.bank_atur ?? { tambah: [], sembunyi: [] };
  return {
    situs: SITUS_TAMU,
    whatsapp: p.admin1_whatsapp || p.admin2_whatsapp || "",
    instagram: tautanSosial("instagram", p.instagram),
    tiktok: tautanSosial("tiktok", p.tiktok),
    logo: alamatLogo(p.logo_bank ?? {}, bank.tambah),
    bank,
  };
});

// Rekening Reka beserta logo banknya. Yang belum punya logo cukup namanya.
export async function denganLogo(rekening) {
  const { logo } = await ambilKontak();
  return rekening.map((r) => ({
    ...r,
    logo: r.jenis === "bank" ? (logoBank(logo, r.nama) ?? null) : null,
  }));
}

export const ambilKutipan = async () =>
  (
    await db(
      "kutipan?select=id,agama,teks,arab,sumber&aktif=is.true&order=dibuat_pada",
      { next: SIMPAN },
    )
  ).data ?? [];

// Satu tema mentah, untuk mencoba tema lain di pratinjau
export const ambilBarisTema = async (id) =>
  (
    await db(
      `tema?select=*&id=eq.${encodeURIComponent(id)}&aktif=is.true&siap=is.true&dihapus_pada=is.null`,
      { next: SIMPAN },
    )
  ).data?.[0] ?? null;

export const ambilKatalog = cache(async () => {
  const baca = (jalur) => db(jalur, { next: SIMPAN });
  const [tema, paket, lagu, atur, bingkai, promo, bantuan, testimoni] =
    await Promise.all([
      baca("tema?select=*&order=urutan&aktif=is.true&dihapus_pada=is.null"),
      baca("paket?select=*&order=urutan&aktif=is.true&dihapus_pada=is.null"),
      baca("lagu?select=*&order=urutan,judul"),
      baca("pengaturan?select=*"),
      baca("bingkai?select=*&order=urutan&aktif=is.true&dihapus_pada=is.null"),
      baca("promo?select=*&order=selesai"),
      baca(
        "bantuan?select=id,bawaan,topik,tanya,jawab,aktif&order=dibuat_pada",
      ),
      baca(
        "testimoni?select=id,nama,isi,rating,foto&status=eq.tampil&order=dibuat_pada.desc&limit=9",
      ),
    ]);
  // Lagu nonaktif atau terhapus tidak bisa dipilih lagi, tapi tema yang masih
  // memakainya tetap berbunyi sama
  const semuaLagu = (lagu.data ?? []).filter(nilaiLagu);
  const daftarLagu = semuaLagu.filter((l) => l.aktif && !l.dihapus_pada);
  const cariLagu = (id) => semuaLagu.find((l) => l.id === id);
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
  const kelas = paket.data?.length ? paket.data : CADANGAN.paket;
  const jalan = promoJalan((promo.data ?? []).filter((x) => !x.kode));
  const temaJadi = semuaTema.length ? semuaTema : CADANGAN.tema;
  return {
    // tarif berisi kelas, harga normal, dan harga setelah promo hari ini
    tema: temaJadi.map((t) => ({
      ...t,
      siap: t.siap !== false,
      tarif: tarif(
        kelas.find((k) => k.id === t.paket_id) ?? kelas[0],
        jalan,
        t.id,
      ),
    })),
    paket: kelas.map((k) => ({
      ...k,
      tarif: tarif(k, jalan),
      jumlahTema: temaJadi.filter(
        (t) => t.siap !== false && t.paket_id === k.id,
      ).length,
    })),
    promo: jalan,
    lagu: isiLagu,
    bingkai: semuaBingkai.length
      ? semuaBingkai
      : BINGKAI.map((b) => ({ ...b, desain: b.id })),
    laguBawaan: nilaiLagu(cariLagu(p?.lagu_bawaan_id)) ?? isiLagu[0].nilai,
    bantuan: bantuan.data ?? [],
    testimoni: (testimoni.data ?? []).map((t) => ({
      ...t,
      foto: t.foto && alamatBerkas("testimoni", t.foto),
    })),
    hargaBooth: p?.harga_booth ?? 10000,
    hargaSuara: p?.harga_suara ?? 10000,
    hargaGaleri: p?.harga_galeri ?? 20000,
    hargaBlast: p?.harga_blast ?? 700,
    admin: p
      ? [
          { nama: p.admin1_nama, whatsapp: p.admin1_whatsapp },
          { nama: p.admin2_nama, whatsapp: p.admin2_whatsapp },
        ]
      : ADMIN,
  };
});
