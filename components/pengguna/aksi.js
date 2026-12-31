"use server";

import { besarAwal } from "@/lib/nama";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  BELUM_LENGKAP,
  GAGAL,
  HASIL_TAYANG,
  SLUG_DIPAKAI,
  TANGGAL,
  UUID,
  WA_SALAH,
  acaraSiap,
  angka,
  bacaUndangan,
  fotoBuangan,
  nomorWa,
  teks,
} from "@/lib/isian";
import { batasFotoTema } from "@/lib/batasFoto";
import { GAGAL_HAPUS, MILIK } from "@/lib/hakEdit";
import { TANDA_KATALOG, ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { ambilSatuSaya, dbSaya, rpcSaya, tokenSaya } from "@/lib/pengguna";
import { pesanData } from "@/lib/pesanAdmin";
import { SITUS_TAMU, hapusBerkas } from "@/lib/supabase";
import { TAMBAHAN } from "@/lib/tambahan";
import { kurangData, sebut } from "./langkah";

// Aksi pemilik undangan. Harga, status, dan kepemilikan ditentukan database,
// bukan dari isian di sini.

function selesai(pesan) {
  revalidatePath("/user", "layout");
  return { pesan };
}

const TERLALU_BANYAK = {
  galat: "Ada 10 undangan yang belum dibayar. Hapus yang tidak jadi dulu.",
};

export async function pesanUndangan(_, isi) {
  const wa = nomorWa(teks(isi, "whatsapp", 30));
  if (wa === null) return WA_SALAH;
  const p = {
    wanita: besarAwal(teks(isi, "wanita", 20)),
    pria: besarAwal(teks(isi, "pria", 20)),
    tanggal: teks(isi, "tanggal"),
    tema_id: teks(isi, "tema_id"),
    cara: teks(isi, "cara"),
    permintaan: teks(isi, "permintaan", 1500),
    whatsapp: wa,
  };
  if (!p.wanita || !p.pria)
    return { galat: "Nama panggilan kedua mempelai wajib diisi." };
  if (!TANGGAL.test(p.tanggal)) return { galat: "Tanggal acara belum diisi." };
  if (p.cara === "admin" && !wa)
    return { galat: "Isi nomor WhatsApp, supaya admin bisa menghubungimu." };
  const { data, pesan } = await rpcSaya("pesan_undangan", { p });
  if (pesan === "terlalu_banyak") return TERLALU_BANYAK;
  if (!data) return { galat: "Undangan belum dibuat. Coba lagi." };
  revalidatePath("/user", "layout");
  redirect(`/user/undangan/${data}${p.cara === "admin" ? "#isi-data" : ""}`);
}

const GALAT_SIMPAN = {
  belum_lengkap: BELUM_LENGKAP,
  ...MILIK,
  dipakai: SLUG_DIPAKAI,
  tema: { galat: "Tema itu sudah tidak tersedia. Pilih yang lain." },
  foto: { galat: "Jumlah foto melewati batas paket undanganmu." },
  kelas_naik: {
    galat:
      "Paket tema itu lebih tinggi. Naik paket dulu dengan membayar selisihnya.",
  },
  kelas_dicek: {
    galat:
      "Pembayaranmu sedang dicek, jadi belum bisa pindah ke tema beda paket.",
  },
  kelas_admin: {
    galat:
      "Undangan ini dibuatkan admin, dan paket tema itu belum termasuk jasa admin.",
  },
  kelas_foto: {
    galat: "Galerimu melebihi batas foto paket tema itu. Kurangi fotonya dulu.",
  },
  batal: { galat: "Pesanan undangan ini sudah dibatalkan." },
  tayang: {
    galat:
      "Undanganmu sudah tayang, jadi isinya dikunci. Minta admin membetulkannya.",
  },
};

// Hanya temanya yang diganti, isinya tetap
export async function pakaiTema(_, isi) {
  const u = await ambilSatuSaya(teks(isi, "id"));
  if (!u) return GAGAL;
  const { data, pesan } = await rpcSaya("simpan_undangan_saya", {
    p_id: u.id,
    p: {
      slug: u.slug,
      tema_id: teks(isi, "tema"),
      lagu_id: u.lagu_id,
      wanita: u.wanita,
      pria: u.pria,
      tanggal_acara: u.tanggal_acara,
      isi: u.isi,
    },
  });
  if (data !== "ok") return GALAT_SIMPAN[data ?? pesan] ?? GAGAL;
  revalidatePath("/user", "layout");
  redirect(`/pratinjau/${u.id}`);
}

// Undangan yang sudah lunas pindah ke kelas lebih tinggi: bayar selisihnya
export async function naikKelas(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await rpcSaya("ajukan_naik", {
    p_undangan: id,
    p_tema: teks(isi, "tema"),
  });
  if (data === "dicek")
    return { galat: "Pembayaran naik paket sebelumnya masih dicek admin." };
  if (data !== "ok") return GAGAL;
  revalidatePath("/user", "layout");
  redirect(`/user/undangan/${id}/naik/bayar`);
}

const HASIL_CHECKOUT = {
  wa: "Nomor WhatsApp belum ada. Isi dulu di Akun saya, atau pilih email.",
  belum_bisa: "Tambahan belum bisa dipesan sekarang.",
  bingkai: "Ada template yang sudah tidak tersedia. Pilih yang lain.",
  banyak: "Paling banyak 10 template.",
  menunggu: "Pembayaran RekaBooth sedang dicek, jadi belum bisa diubah.",
  dicek: "Pembayaranmu sedang dicek admin.",
  lunas: "Pesanan ini sudah lunas.",
  batal: "Pesanan ini sudah dibatalkan.",
};

// Menyimpan tambahan dan tujuan invoice, lalu lanjut ke pembayaran. Jumlahnya
// dihitung database.
export async function lanjutBayar(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const pecah = (nama) => teks(isi, nama, 450).split(",").filter(Boolean);
  const { data } = await rpcSaya("atur_checkout", {
    p_undangan: id,
    p_booth: pecah("booth"),
    p_suara: teks(isi, "suara") === "ya",
    p_galeri: teks(isi, "galeri") === "ya",
    p_invoice: pecah("invoice"),
  });
  if (data !== "ok")
    return HASIL_CHECKOUT[data] ? { galat: HASIL_CHECKOUT[data] } : GAGAL;
  revalidatePath("/user", "layout");
  redirect(`/user/undangan/${id}/bayar?langkah=bayar`);
}

const HASIL_KODE = {
  salah: "Kode ini tidak dikenal. Cek lagi tulisannya, ya.",
  belum_mulai: "Kode ini belum mulai berlaku.",
  selesai: "Masa berlaku kode ini sudah lewat.",
  bukan_tema: "Kode ini tidak berlaku untuk tema atau paket yang kamu pilih.",
  habis: "Kuota kode ini sudah habis dipakai.",
  sering: "Terlalu banyak mencoba. Tunggu 1 jam, lalu coba lagi.",
  kurang: "Harga promo yang sekarang sudah lebih murah daripada kode ini.",
  dicek: "Pembayaranmu sedang dicek, jadi kodenya belum bisa diubah.",
};

export async function pakaiKode(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await rpcSaya("pakai_kode", {
    p_undangan: id,
    p_kode: teks(isi, "kode", 30),
  });
  if (data !== "ok")
    return HASIL_KODE[data] ? { galat: HASIL_KODE[data] } : GAGAL;
  return selesai("Kode terpasang.");
}

async function simpanIsi(isi) {
  const id = teks(isi, "id");
  const lama = await ambilSatuSaya(id);
  if (!lama) return GAGAL;
  const { baris, galat } = bacaUndangan(
    isi,
    batasFotoTema(await ambilKatalog(), teks(isi, "tema_id"), lama),
  );
  if (galat) return { galat };
  const { data, pesan } = await rpcSaya("simpan_undangan_saya", {
    p_id: id,
    p: baris,
  });
  if (data !== "ok") return GALAT_SIMPAN[data ?? pesan] ?? GAGAL;
  const buangan = fotoBuangan(lama.isi, baris.isi);
  if (buangan.length) await hapusBerkas("undangan", buangan, await tokenSaya());
  // Begitu namanya diisi, alamat undangannya dibuat ulang oleh database
  const { data: kini } = await rpcSaya("satu_undangan_saya", { p_id: id });
  return { u: { ...lama, ...baris, slug: kini?.slug ?? baris.slug } };
}

// Halaman Studio. Tanpa id berarti undangannya baru dibuat sekarang, sekaligus
// dengan semua isinya. id ikut dikembalikan supaya simpanan berikutnya tidak
// membuat undangan kedua.
export async function simpanStudio(isi) {
  let id = teks(isi, "id");
  if (!id) {
    const batas = batasFotoTema(await ambilKatalog(), teks(isi, "tema_id"));
    isi.set("slug", "baru");
    const { baris, galat } = bacaUndangan(isi, batas);
    if (galat) return { galat };
    const { data, pesan } = await rpcSaya("pesan_undangan", {
      p: {
        wanita: baris.wanita,
        pria: baris.pria,
        tanggal: baris.tanggal_acara,
        tema_id: baris.tema_id,
        cara: "sendiri",
      },
    });
    if (pesan === "terlalu_banyak") return TERLALU_BANYAK;
    if (!data) return { galat: "Undangan belum dibuat. Coba lagi." };
    id = data;
    const u = await ambilSatuSaya(id);
    if (!u) return { ...GAGAL, id };
    isi.set("id", id);
    isi.set("slug", u.slug);
    if (teks(isi, "lagu_id") === "ikut") isi.set("lagu_id", u.lagu_id ?? "");
  }
  const { u, galat } = await simpanIsi(isi);
  return galat
    ? { galat, id }
    : { ...selesai("Draf tersimpan."), id, slug: u.slug };
}

// Dibuatkan admin: datanya disimpan, dicek lengkapnya, lalu dibuatkan pesan
// WhatsApp untuk admin utama. Admin juga mendapat notifikasi di Reka.
export async function kirimDataAdmin(_, isi) {
  const { u, galat } = await simpanIsi(isi);
  if (galat) return { galat };
  if (teks(isi, "simpan") === "ya")
    return selesai("Tersimpan. Lanjutkan kapan saja.");
  const kurang = kurangData(u);
  if (kurang.length) {
    revalidatePath("/user", "layout");
    return {
      galat: `Sudah disimpan, tapi belum lengkap. Isi dulu ${sebut(kurang)}.`,
    };
  }
  const { data } = await rpcSaya("kirim_data_admin", { p_undangan: u.id });
  if (data !== "ok") return GAGAL;
  revalidatePath("/admin", "layout");
  const { admin, tema } = await ambilKatalog();
  return {
    ...selesai("Data terkirim."),
    wa: tautanWhatsApp(
      admin.find((a) => a.whatsapp)?.whatsapp,
      pesanData({
        u,
        tema: tema.find((t) => t.id === u.tema_id)?.nama ?? u.tema.nama,
        situs: SITUS_TAMU,
      }),
    ),
  };
}

// Selama diizinkan, admin boleh membetulkan undangan buatan pelanggan
export async function izinAdminSaya(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const boleh = teks(isi, "boleh") === "ya";
  const { data } = await rpcSaya("atur_izin_admin", {
    p_undangan: id,
    p_boleh: boleh,
  });
  if (data !== "ok") return GAGAL;
  revalidatePath("/admin", "layout");
  return selesai(boleh ? "Admin sudah boleh mengubah." : "Izinnya dicabut.");
}

export async function izinFeedSaya(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await rpcSaya("atur_izin_feed", {
    p_undangan: id,
    p_boleh: teks(isi, "boleh") === "ya",
  });
  if (data !== "ok") return GAGAL;
  revalidatePath("/admin/konten");
  return selesai("Pilihanmu tersimpan.");
}

const HASIL_TESTIMONI = {
  belum_tayang: {
    galat: "Testimoni hanya untuk undangan yang sudah dibayar dan tayang.",
  },
  panjang: { galat: "Tulis 10 sampai 280 huruf, ya." },
  rating: { galat: "Beri bintangnya dulu, ya." },
  foto: { galat: "Fotonya belum terunggah. Pilih lagi, lalu kirim." },
};

const fotoTestimoni = async (id) =>
  (await dbSaya(`testimoni?select=foto&undangan_id=eq.${id}`)).data?.[0]?.foto;

export async function kirimTestimoni(_, isi) {
  const id = teks(isi, "id");
  const foto = teks(isi, "foto");
  const rating = angka(isi, "rating", 1, 5);
  if (!UUID.test(id)) return GAGAL;
  if (!rating) return HASIL_TESTIMONI.rating;
  if (!foto) return HASIL_TESTIMONI.foto;
  const lama = await fotoTestimoni(id);
  const { data } = await rpcSaya("kirim_testimoni", {
    p_undangan: id,
    p_isi: teks(isi, "isi", 400),
    p_rating: rating,
    p_foto: foto,
    p_boleh_ig: isi.get("boleh_ig") === "ya",
  });
  if (data !== "ok") return HASIL_TESTIMONI[data] ?? GAGAL;
  if (lama && lama !== foto)
    await hapusBerkas("testimoni", [lama], await tokenSaya());
  // Yang tadinya tampil di website turun dulu sampai dicek lagi
  updateTag(TANDA_KATALOG);
  revalidatePath("/admin/testimoni");
  return selesai("Terima kasih! Testimonimu sudah sampai ke admin.");
}

export async function hapusTestimoniSaya(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const lama = await fotoTestimoni(id);
  const { data } = await dbSaya(`testimoni?undangan_id=eq.${id}`, {
    metode: "DELETE",
  });
  if (!data?.length) return GAGAL;
  if (lama) await hapusBerkas("testimoni", [lama], await tokenSaya());
  updateTag(TANDA_KATALOG);
  revalidatePath("/admin/testimoni");
  return selesai("Testimoni dihapus.");
}

export async function ajukanSaya(_, isi) {
  const u = await ambilSatuSaya(teks(isi, "id"));
  if (!u) return GAGAL;
  if (!acaraSiap(u.isi.acara).length || !u.isi.tempat?.nama)
    return { galat: "Isi jam acara dan nama tempat, lalu simpan dulu." };
  const { data } = await rpcSaya("ajukan_tayang", { p_undangan: u.id });
  const kabar = HASIL_TAYANG[data] ?? GAGAL;
  return kabar.pesan ? selesai(kabar.pesan) : kabar;
}

// Foto dan semua berkasnya dihapus database lewat fungsi bersih-berkas
export async function hapusUndanganSaya(_, isi) {
  const u = await ambilSatuSaya(teks(isi, "id"));
  if (!u) return GAGAL;
  const { data } = await rpcSaya("hapus_undangan", { p_id: u.id });
  if (data !== "ok") return GAGAL_HAPUS[data] ?? GAGAL;
  revalidatePath("/user", "layout");
  redirect(u.pesanan.lunas_pada ? "/user/aktif" : "/user/draf");
}

export async function aturTayangSaya(_, isi) {
  const nyala = teks(isi, "nyala") === "ya";
  const { data } = await rpcSaya("atur_tayang_saya", {
    p_id: teks(isi, "id"),
    p_nyala: nyala,
  });
  if (data !== "ok") return GAGAL;
  return selesai(
    nyala
      ? "Undangan aktif lagi."
      : "Undangan dinonaktifkan. Tamu tidak bisa membukanya.",
  );
}

export async function hapusUcapanSaya(_, isi) {
  const id = angka(isi, "id", 1, Number.MAX_SAFE_INTEGER);
  if (!id) return GAGAL;
  const { data } = await dbSaya(`ucapan?id=eq.${id}`, { metode: "DELETE" });
  return data?.length ? selesai("Ucapan dihapus.") : GAGAL;
}

export async function hapusInvoiceSaya(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await rpcSaya("hapus_invoice_saya", { p_id: id });
  return data === "ok" ? selesai("Invoice dihapus.") : GAGAL;
}

const HASIL_BUKTI = {
  ok: { pesan: "Bukti terkirim. Admin akan mengeceknya." },
  sudah_ada: { galat: "Bukti sebelumnya masih dicek admin." },
  berubah: {
    galat:
      "Jumlahnya baru saja berubah. Muat ulang halaman ini, lalu cek totalnya.",
  },
  lunas: { galat: "Ini sudah lunas." },
  batal: { galat: "Pesanan ini sudah dibatalkan." },
  drive: { galat: "Sambungkan Google Drive dulu sebelum membayar." },
};

export async function batalkanSaya(_, isi) {
  const id = teks(isi, "id");
  const untuk = teks(isi, "untuk");
  if (!UUID.test(id)) return GAGAL;
  if (untuk !== "undangan" && !Object.hasOwn(TAMBAHAN, untuk)) return GAGAL;
  const { data } = await rpcSaya("batalkan_saya", {
    p_undangan: id,
    p_untuk: untuk,
  });
  if (data === "dicek") return HASIL_BUKTI.sudah_ada;
  if (data === "lunas")
    return { galat: "Sudah ada yang lunas. Hubungi admin untuk membatalkan." };
  // "batal": sudah dibatalkan dari perangkat lain
  if (!["ok", "batal"].includes(data)) return GAGAL;
  revalidatePath("/", "layout");
  redirect(`/user/undangan/${id}`);
}

/* Notifikasi di perangkat pelanggan */

export async function kunciNotifSaya() {
  return (await rpcSaya("kunci_notif")).data ?? null;
}

export async function pasangNotifSaya(l) {
  const { data } = await rpcSaya("notif_pasang", {
    p_alamat: String(l?.alamat ?? ""),
    p_p256dh: String(l?.p256dh ?? ""),
    p_auth: String(l?.auth ?? ""),
  });
  return data === "ok" ? { pesan: "Menyala." } : GAGAL;
}

export async function cabutNotifSaya(alamat) {
  await rpcSaya("notif_cabut", { p_alamat: String(alamat ?? "") });
}

export async function kirimBukti(_, isi) {
  const id = teks(isi, "id");
  const bukti = teks(isi, "bukti");
  const tujuan = teks(isi, "tujuan", 60);
  if (!UUID.test(id) || !tujuan) return GAGAL;
  if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/.test(bukti))
    return { galat: "Pilih foto atau tangkapan layar bukti bayarnya dulu." };
  const untuk = teks(isi, "untuk");
  const fungsiBukti = Object.hasOwn(TAMBAHAN, untuk)
    ? `kirim_bukti_${untuk}`
    : "kirim_bukti_checkout";
  const { data } = await rpcSaya(fungsiBukti, {
    p_undangan: id,
    p_tujuan: tujuan,
    p_bukti: bukti,
    p_catatan: teks(isi, "catatan", 300),
    ...(fungsiBukti === "kirim_bukti_checkout" && {
      p_jumlah: angka(isi, "jumlah", 0, 100000000),
    }),
  });
  const hasil = HASIL_BUKTI[data] ?? GAGAL;
  if (!hasil.pesan) return hasil;
  revalidatePath("/admin", "layout");
  return selesai(hasil.pesan);
}
