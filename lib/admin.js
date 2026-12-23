import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { wajibAdmin } from "./akun";
import { COOKIE_AKSES, alamatBerkas, db } from "./supabase";
import { duaMinggu, hariJakarta, sisaHari } from "./tanggal";

// Semua data admin lewat sini. Perannya diperiksa di sini dan sekali lagi oleh
// aturan database.
export async function tokenAdmin() {
  await wajibAdmin();
  return (await cookies()).get(COOKIE_AKSES)?.value;
}

export const dbAdmin = async (jalur, opsi) =>
  db(jalur, { ...opsi, token: await tokenAdmin() });

async function baca(jalur) {
  const { data } = await dbAdmin(jalur);
  if (!data) throw new Error("Data admin belum bisa dibuka");
  return data;
}

export const ambilProfil = cache(async () => {
  const pengguna = await wajibAdmin();
  const { data } = await dbAdmin(`profiles?select=foto&id=eq.${pengguna.id}`);
  const berkas = data?.[0]?.foto ?? null;
  return {
    ...pengguna,
    berkas,
    foto: berkas && alamatBerkas("profil", berkas),
  };
});

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const statusUndangan = (u) =>
  u.status === "aktif" && Date.parse(u.berakhir_pada) < Date.now()
    ? "habis"
    : u.status;

const lengkapi = (p) => ({
  ...p,
  pasangan: p.undangan ? `${p.undangan.wanita} & ${p.undangan.pria}` : p.nama,
  masuk: hariJakarta(p.dibuat_pada),
  sisa: p.undangan ? sisaHari(p.undangan.tanggal_acara) : 0,
});

const PESANAN =
  "pesanan?select=*,undangan(id,slug,wanita,pria,tanggal_acara,status,tema_id,berakhir_pada)";

export const ambilPesanan = async () =>
  (await baca(`${PESANAN}&order=dibuat_pada.desc`)).map(lengkapi);

export async function ambilSatuPesanan(nomor) {
  if (!/^\d{1,9}$/.test(nomor)) return null;
  const [p] = await baca(`${PESANAN}&nomor=eq.${nomor}`);
  return p ? lengkapi(p) : null;
}

export const ambilDaftarUndangan = async () =>
  (await baca("daftar_undangan?select=*&order=tanggal_acara")).map((u) => ({
    ...u,
    pasangan: `${u.wanita} & ${u.pria}`,
    keadaan: statusUndangan(u),
    sisa: sisaHari(u.tanggal_acara),
  }));

export async function ambilUndangan(id) {
  if (!UUID.test(id)) return null;
  const [[u], [ringkas], kunjungan, ucapan] = await Promise.all([
    baca(`undangan?select=*,tema(*),lagu(*),pesanan(*)&id=eq.${id}`),
    baca(`daftar_undangan?select=*&id=eq.${id}`),
    baca(`kunjungan?select=hari,dibuka&undangan_id=eq.${id}`),
    baca(
      `ucapan?select=*&undangan_id=eq.${id}&order=dibuat_pada.desc&limit=300`,
    ),
  ]);
  if (!u) return null;
  return {
    ...u,
    ringkas,
    ucapan,
    keadaan: statusUndangan(u),
    harian: duaMinggu().map((tanggal) => ({
      tanggal,
      jumlah: kunjungan.find((k) => k.hari === tanggal)?.dibuka ?? 0,
    })),
  };
}

export const ambilKunjunganHarian = async () => {
  const hari = duaMinggu();
  const data = await baca(`kunjungan?select=hari,dibuka&hari=gte.${hari[0]}`);
  return hari.map((tanggal) => ({
    tanggal,
    jumlah: data
      .filter((k) => k.hari === tanggal)
      .reduce((n, k) => n + k.dibuka, 0),
  }));
};

export const ambilLagu = () => baca("lagu?select=*&order=urutan,judul");
export const ambilTema = () => baca("tema?select=*&order=urutan");
export const ambilPaket = () => baca("paket?select=*&order=urutan");
export const ambilPengaturan = async () =>
  (await baca("pengaturan?select=*"))[0];
export const ambilAkun = () =>
  baca(
    "profiles?select=id,email,display_name,created_at&order=created_at.desc",
  );

// Uang masuk dihitung dari tanggal lunas, bukan tanggal pesan
export function pemasukanHarian(pesanan) {
  return duaMinggu().map((tanggal) => ({
    tanggal,
    jumlah: pesanan
      .filter((p) => p.lunas_pada && hariJakarta(p.lunas_pada) === tanggal)
      .reduce((n, p) => n + p.harga, 0),
  }));
}
