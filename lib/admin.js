import "server-only";

import { cookies } from "next/headers";
import { wajibAdmin } from "./akun";
import { TANGGAL, UUID, rapikanIsi } from "./isian";
import { denganLogo, nilaiLagu } from "./katalog";
import { ambilProfil as profilSaya } from "./pengguna";
import { COOKIE_AKSES, alamatBerkas, db, tautanRahasia } from "./supabase";
import { TAMBAHAN } from "./tambahan";
import { statusUndangan } from "./status";
import { latarFoto } from "./undangan";
import { PAKAI_YOUTUBE } from "./youtube";
import { duaMinggu, hariJakarta, sisaHari, waktuJakarta } from "./tanggal";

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

// Dipakai layout admin, jadi perannya diperiksa dulu
export async function ambilProfil() {
  await wajibAdmin();
  return profilSaya();
}

const lengkapi = (p) => ({
  ...p,
  pasangan: p.undangan ? `${p.undangan.wanita} & ${p.undangan.pria}` : p.nama,
  buktiMenunggu: p.pembayaran.some((b) => b.status === "menunggu"),
  masuk: hariJakarta(p.dibuat_pada),
  sisa: p.undangan ? sisaHari(p.undangan.tanggal_acara) : 0,
});

const PESANAN =
  "pesanan?select=*,undangan(id,slug,wanita,pria,tanggal_acara,status,tema_id,berakhir_pada,booth(harga,pilihan,lunas_pada,metode_bayar),suara(harga,lunas_pada,metode_bayar),galeri(harga,lunas_pada,metode_bayar)),pembayaran(status)";

// Tagihan yang belum dibayar mengikuti promo yang sedang jalan
const segarkanHarga = () => dbAdmin("rpc/segarkan_harga", { metode: "POST" });

export const ambilPesanan = async () => {
  await segarkanHarga();
  return (await baca(`${PESANAN}&order=dibuat_pada.desc`)).map(lengkapi);
};

// Yang sudah lunas dan meminta invoice, tapi belum dikirimi
export const ambilInvoiceKirim = async () =>
  (
    await baca(
      `${PESANAN}&lunas_pada=not.is.null&invoice_dikirim_pada=is.null&invoice_ke=neq.{}&order=lunas_pada`,
    )
  ).map(lengkapi);

export async function ambilSatuPesanan(nomor) {
  if (!/^\d{1,9}$/.test(nomor)) return null;
  await segarkanHarga();
  const [p] = await baca(`${PESANAN}&nomor=eq.${nomor}`);
  return p ? lengkapi(p) : null;
}

// Draf yang masih disusun pelanggan sendiri tidak ikut. Yang tampil: semua draf
// buatan admin, dan milik pelanggan mulai dari menunggu persetujuan.
export async function ambilDaftarUndangan() {
  const [semua, tanggapan] = await Promise.all([
    baca("daftar_undangan?select=*&order=tanggal_acara"),
    baca("tanggapan?select=undangan_id,cocok,selesai_pada&order=id.desc"),
  ]);
  return semua
    .map((u) => ({
      ...u,
      // Jawaban terakhir pemesan di link pratinjaunya
      tanggapan: tanggapan.find((t) => t.undangan_id === u.id),
      pasangan: `${u.wanita} & ${u.pria}`,
      keadaan: statusUndangan(u),
      sisa: sisaHari(u.tanggal_acara),
      latar: latarFoto(u.foto),
    }))
    .filter((u) => u.keadaan !== "draf" || u.cara === "admin");
}

export async function ambilUndangan(id) {
  if (!UUID.test(id)) return null;
  const [[u], [ringkas], kunjungan, ucapan] = await Promise.all([
    baca(
      `undangan?select=*,tema(*),lagu(*),pesanan(*),booth(harga,lunas_pada),suara(harga,lunas_pada),galeri(harga,lunas_pada),pratinjau(kode,dikirim_pada),tanggapan(id,cocok,isi,dibuat_pada,selesai_pada)&id=eq.${id}&tanggapan.order=id.desc`,
    ),
    baca(`daftar_undangan?select=*&id=eq.${id}`),
    baca(`kunjungan?select=hari,dibuka&undangan_id=eq.${id}`),
    baca(
      `ucapan?select=*&undangan_id=eq.${id}&order=dibuat_pada.desc&limit=300`,
    ),
  ]);
  if (!u || u.status === "dihapus") return null;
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

const IZIN = (boleh) =>
  boleh === true ? "izin" : boleh === false ? "tolak" : "tanya";

// Bahan konten Instagram: undangan yang sudah berisi foto milik pasangannya.
// Foto contoh dari Reka (/foto/...) tidak ikut.
export const ambilTestimoni = async () =>
  (
    await baca(
      "testimoni?select=id,nama,isi,rating,foto,boleh_ig,disimpan,status,dibuat_pada,undangan(tema(nama))&order=dibuat_pada.desc&limit=200",
    )
  ).map((t) => ({
    ...t,
    tema: t.undangan?.tema?.nama,
    foto: t.foto && alamatBerkas("testimoni", t.foto),
    hari: hariJakarta(t.dibuat_pada),
  }));

export const ambilKonten = async () =>
  (
    await baca(
      "undangan?select=id,wanita,pria,tanggal_acara,boleh_feed,foto:isi->foto,pesanan(whatsapp,status)&order=dibuat_pada.desc",
    )
  )
    .filter((u) => u.pesanan?.status !== "batal")
    .map((u) => ({
      id: u.id,
      wanita: u.wanita,
      pria: u.pria,
      tanggal: u.tanggal_acara,
      izin: IZIN(u.boleh_feed),
      whatsapp: u.pesanan?.whatsapp ?? "",
      foto: [
        u.foto?.utama,
        ...(u.foto?.galeri ?? []),
        u.foto?.wanita,
        u.foto?.pria,
      ]
        .filter((f) => f?.url && !f.url.startsWith("/"))
        .filter((f, i, semua) => semua.findIndex((x) => x.url === f.url) === i)
        // Alamatnya dibedakan, supaya browser tidak memakai simpanan lama yang
        // belum boleh digambar ke kanvas
        .map((f) => ({
          url: `${alamatBerkas("undangan", f.url)}?feed=1`,
          y: Number(f.y) || 0,
        })),
    }))
    .filter((u) => u.foto.length);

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

export const ambilLagu = async () =>
  (
    await baca(
      `lagu?select=*,tema(count),undangan(count),pengaturan(count)&order=urutan,judul${PAKAI_YOUTUBE ? "" : "&jenis=eq.berkas"}`,
    )
  ).map((l) => ({ ...l, nilai: nilaiLagu(l) }));
export const ambilBantuan = () => baca("bantuan?select=*&order=dibuat_pada");
export const ambilSemuaKutipan = () =>
  baca("kutipan?select=*&order=dibuat_pada");
export const ambilTema = () => baca("tema?select=*&order=urutan");
export const ambilPromo = async () => {
  const [promo, dipakai] = await Promise.all([
    baca("promo?select=*&order=selesai.desc,dibuat_pada.desc"),
    baca("pesanan?select=promo_id&promo_id=not.is.null&lunas_pada=not.is.null"),
  ]);
  return promo.map((p) => ({
    ...p,
    dipakai: dipakai.filter((x) => x.promo_id === p.id).length,
  }));
};
export const ambilPaket = () => baca("paket?select=*&order=urutan");
export const ambilPengaturan = async () =>
  (await baca("pengaturan?select=*"))[0];
export const ambilTim = async () => {
  const { data } = await dbAdmin("rpc/daftar_tim");
  if (!data) throw new Error("Data tim belum bisa dibuka");
  return data.map((t) => ({
    ...t,
    foto: t.foto && alamatBerkas("profil", t.foto),
  }));
};
export const ambilDaftarGaleri = async () =>
  (await baca("rpc/daftar_galeri")).map((g) => ({
    ...g,
    pasangan: `${g.wanita} & ${g.pria}`,
    keadaan: statusUndangan(g),
    sisa: sisaHari(g.tanggal_acara),
  }));
export const ambilBingkai = () => baca("bingkai?select=*&order=urutan");
export const ambilRekening = async () =>
  denganLogo(await baca("rekening?select=*&order=urutan,updated_at"));
// Bukti bayar disimpan tertutup, jadi fotonya dibuka lewat tautan sementara
export async function ambilPembayaran() {
  const daftar = await baca(
    "pembayaran?select=*,pesanan(nomor,nama,whatsapp,harga,paket_nama,lunas_pada,undangan(wanita,pria))&order=dibuat_pada.desc&limit=200",
  );
  const foto = await tautanRahasia(
    "bukti",
    daftar.map((b) => b.bukti),
    await tokenAdmin(),
  );
  return daftar.map((b) => ({ ...b, foto: foto[b.bukti] ?? null }));
}

// Formulir untuk undangan yang dibuatkan admin. Isinya bisa ditulis siapa saja
// yang punya linknya, jadi dirapikan dulu sebelum ditampilkan.
export const ambilFormulir = async () =>
  (
    await baca(
      // Yang baru dibuka dan belum ada nama atau nomornya tidak ditampilkan
      "formulir?select=*&or=(status.neq.baru,nama.neq.,whatsapp.neq.)&order=diubah_pada.desc&limit=200",
    )
  ).map((f) => ({
    ...f,
    isi: {
      tema_id: String(f.isi.tema_id ?? ""),
      wanita: String(f.isi.wanita ?? "").slice(0, 20),
      pria: String(f.isi.pria ?? "").slice(0, 20),
      tanggal_acara: TANGGAL.test(f.isi.tanggal_acara)
        ? f.isi.tanggal_acara
        : "",
      isi: rapikanIsi(f.isi.isi ?? {}, 16),
    },
  }));

export const ambilAkun = async () =>
  (
    await baca(
      "profiles?select=id,email,display_name,foto,whatsapp,created_at&order=created_at.desc",
    )
  ).map((a) => ({ ...a, foto: a.foto && alamatBerkas("profil", a.foto) }));

// Semua uang masuk: pesanan undangan dan tambahannya yang sudah lunas
export const uangMasuk = (pesanan) =>
  pesanan
    .flatMap((p) => {
      const tambahan = Object.entries(TAMBAHAN).flatMap(([id, { nama }]) => {
        const t = p.undangan?.[id];
        return t?.lunas_pada
          ? [{ ...p, ...t, id: `${id}-${p.id}`, paket_nama: nama }]
          : [];
      });
      return [p, ...tambahan];
    })
    .filter((p) => p.lunas_pada);

// Uang masuk dihitung dari tanggal lunas, bukan tanggal pesan
export function pemasukanHarian(pesanan) {
  return duaMinggu().map((tanggal) => ({
    tanggal,
    jumlah: uangMasuk(pesanan)
      .filter((p) => hariJakarta(p.lunas_pada) === tanggal)
      .reduce((n, p) => n + p.harga, 0),
  }));
}

/* Notifikasi dan cadangan */

export async function ambilNotif() {
  const { data } = await dbAdmin("rpc/notif_saya", { metode: "POST" });
  if (!data) return { kunci: null, daftar: [] };
  return {
    kunci: data.kunci,
    daftar: data.daftar.map((n) => ({
      ...n,
      waktu: waktuJakarta(n.dibuat_pada),
    })),
  };
}

// Dipakai di semua halaman admin, jadi kegagalannya tidak boleh menutup halaman
export async function ambilJumlahNotif() {
  const { data } = await dbAdmin("rpc/notif_jumlah", { metode: "POST" });
  return Number(data) || 0;
}

// Khusus pemilik, diperiksa lagi di database
export const ambilPenggunaan = () => baca("rpc/penggunaan");

const SEHARI = 26 * 3600 * 1000;

export async function ambilCadangan() {
  const daftar = await baca(
    "cadangan?select=id,berkas,ukuran,isi,jenis,dibuat_pada,dicek_pada,diunduh_pada&order=dibuat_pada.desc",
  );
  const paling = (kolom) =>
    daftar
      .map((c) => c[kolom])
      .filter(Boolean)
      .sort((a, b) => Date.parse(b) - Date.parse(a))[0];
  const dicek = paling("dicek_pada");
  const diunduh = paling("diunduh_pada");
  return {
    terakhir: dicek && waktuJakarta(dicek),
    terlambat: !dicek || Date.now() - Date.parse(dicek) > SEHARI,
    diunduh: diunduh && waktuJakarta(diunduh),
    daftar: daftar.map(({ id, berkas, ukuran, isi, jenis, dibuat_pada }) => ({
      id,
      berkas,
      ukuran,
      isi,
      jenis,
      waktu: waktuJakarta(dibuat_pada),
    })),
  };
}
