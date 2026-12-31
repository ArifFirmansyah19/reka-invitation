import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { wajibMasuk } from "./akun";
import { UUID } from "./isian";
import { COOKIE_AKSES, alamatBerkas, db, tautanRahasia } from "./supabase";
import { duaMinggu, hariJakarta, sisaHari } from "./tanggal";
import { denganLogo, gabungTema, nilaiLagu } from "./katalog";
import { warnai } from "./palet";
import { latarFoto } from "./undangan";
import { statusUndangan } from "./status";
import { totalTagihan } from "./tagihan";

// Data milik pengguna yang sedang masuk. Database hanya memberi miliknya.
export async function tokenSaya() {
  await wajibMasuk("/user");
  return (await cookies()).get(COOKIE_AKSES)?.value;
}

export const dbSaya = async (jalur, opsi) =>
  db(jalur, { ...opsi, token: await tokenSaya() });

export const rpcSaya = (nama, isi = {}) =>
  dbSaya(`rpc/${nama}`, { metode: "POST", isi });

async function baca(permintaan) {
  const { data, kode } = await permintaan;
  if (kode) throw new Error("Data belum bisa dibuka");
  return data;
}

export const ambilProfil = cache(async () => {
  const pengguna = await wajibMasuk("/user");
  const { data } = await dbSaya(
    `profiles?select=foto,whatsapp&id=eq.${pengguna.id}`,
  );
  const berkas = data?.[0]?.foto ?? null;
  return {
    ...pengguna,
    whatsapp: data?.[0]?.whatsapp ?? "",
    berkas,
    foto: berkas && alamatBerkas("profil", berkas),
  };
});

const lengkapi = (u) => ({
  ...u,
  pasangan: `${u.wanita} & ${u.pria}`,
  keadaan: statusUndangan(u),
  sisa: sisaHari(u.tanggal_acara),
});

// Promo mulai dan selesai sendiri, jadi tagihan yang belum dibayar dihitung
// ulang sebelum ditampilkan
const segarkanHarga = cache(() => rpcSaya("segarkan_harga"));

// Yang sudah dihapus tinggal catatan pembayarannya, untuk riwayat dan invoice
export const ambilUndanganSaya = async ({ dihapus = false } = {}) => {
  await segarkanHarga();
  const semua = await baca(rpcSaya("undangan_saya"));
  const dipakai = semua.filter((u) => dihapus || u.status !== "dihapus");
  return dipakai.map((u) => {
    const tema = u.tema && gabungTema(u.tema);
    return {
      ...lengkapi(u),
      // Sampul kecil di daftar: fotonya sendiri, atau contoh temanya
      latar: latarFoto(u.foto) ?? tema?.foto ?? "#F1EFF0",
      // Sampul asli: tema, warna, dan foto yang dipilih pelanggan
      sampul: tema && warnai(tema, u.warna),
      total: u.harga + totalTagihan(u.tambahan),
    };
  });
};

export const ambilSatuSaya = cache(async (id, dihapus = false) => {
  if (!UUID.test(id)) return null;
  await segarkanHarga();
  const u = await baca(rpcSaya("satu_undangan_saya", { p_id: id }));
  if (!u || (u.status === "dihapus" && !dihapus)) return null;
  const hasil = lengkapi(u);
  return {
    ...hasil,
    ringkas: { ...u.ringkas, sisa: hasil.sisa },
    harian: duaMinggu().map((tanggal) => ({
      tanggal,
      jumlah: u.kunjungan.find((k) => k.hari === tanggal)?.dibuka ?? 0,
    })),
  };
});

// Lagu untuk Studio beserta alamat putarnya. Hasilnya fungsi: yang sudah
// dimatikan hanya ikut kalau sedang dipakai undangannya.
export async function ambilLaguStudio() {
  const semua = await baca(dbSaya("lagu?select=*&order=urutan,judul"));
  return (dipakai) =>
    semua
      .filter((l) => (l.aktif && !l.dihapus_pada) || l.id === dipakai)
      .map((l) => ({ ...l, nilai: nilaiLagu(l) }));
}

// Keadaan checkout satu undangan: tambahan, tujuan invoice, dan tagihannya
export const ambilCheckout = (id) =>
  baca(rpcSaya("data_checkout", { p_undangan: id }));

// Yang sudah lunas saja, terbit sendiri saat pembayarannya diterima
export const ambilInvoiceSaya = () => baca(rpcSaya("invoice_saya"));

// Bentuknya sama dengan pesanan di halaman admin, supaya invoicenya sama
export const invoiceSaya = (u, d) => ({
  ...u.pesanan,
  pasangan: u.pasangan,
  undangan: d && { booth: d.booth, suara: d.suara, galeri: d.galeri },
  masuk: hariJakarta(u.pesanan.dibuat_pada),
});

// Data RekaBooth, pesan suara, atau GaleryManten satu undangan. Admin juga boleh membukanya.
export async function ambilTambahan(untuk, id) {
  if (!UUID.test(id)) return null;
  const [d, saya] = await Promise.all([
    baca(rpcSaya(`data_${untuk}`, { p_undangan: id })),
    wajibMasuk("/user"),
  ]);
  return (
    d && {
      ...d,
      pasangan: `${d.wanita} & ${d.pria}`,
      keadaan: statusUndangan(d),
      // Akun yang ditawarkan lebih dulu saat menyambungkan Google Drive
      emailGoogle: saya.google ? saya.email : "",
    }
  );
}

export const siapkanQr = (id) =>
  baca(rpcSaya("siapkan_galeri", { p_undangan: id }));

export const ambilBooth = (id) => ambilTambahan("booth", id);

export const ambilPesanSuara = (id) =>
  baca(
    dbSaya(
      `suara_pesan?select=id,nama,detik,drive_id,dibuat_pada&undangan_id=eq.${id}&drive_id=not.is.null&order=dibuat_pada.desc&limit=500`,
    ),
  );

export const ambilTestimoniSaya = async () =>
  (
    await baca(
      dbSaya("testimoni?select=undangan_id,isi,rating,foto,boleh_ig,status"),
    )
  ).map((t) => ({ ...t, alamat: t.foto && alamatBerkas("testimoni", t.foto) }));

export const ambilRekening = async () =>
  denganLogo(
    await baca(
      dbSaya("rekening?select=*&aktif=is.true&order=urutan,updated_at"),
    ),
  );

// Dibaca per 1000 baris, karena itu batas sekali baca dari database
export async function ambilTamu(id) {
  const semua = [];
  for (let mulai = 0; mulai < 3000; mulai += 1000) {
    const bagian = await baca(
      dbSaya(
        `tamu?select=id,nama,nomor,dikirim_pada&undangan_id=eq.${id}&order=id&limit=1000&offset=${mulai}`,
      ),
    );
    semua.push(...bagian);
    if (bagian.length < 1000) break;
  }
  return semua;
}

export const fotoBukti = async (berkas) =>
  tautanRahasia("bukti", berkas, await tokenSaya());
