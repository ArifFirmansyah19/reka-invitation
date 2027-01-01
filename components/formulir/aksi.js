"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { kurangData, sebut } from "@/components/pengguna/langkah";
import { dbAdmin } from "@/lib/admin";
import {
  GAGAL,
  UUID,
  WA_SALAH,
  acaraSiap,
  angka,
  bacaUndangan,
  nomorWa,
  rapikanIsi,
  teks,
} from "@/lib/isian";
import { batasFotoTema } from "@/lib/batasFoto";
import { cekEmail } from "@/lib/cekEmail";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { NAMA_KOSONG, tanpaPengganti } from "@/lib/kosong";
import { rpcSaya } from "@/lib/pengguna";
import { pesanFormulir } from "@/lib/pesanAdmin";
import { SITUS_TAMU, db, fungsi } from "@/lib/supabase";
import { TANGGAL_KOSONG } from "@/lib/tanggal";

const KODE = /^[0-9a-f]{32}$/;
const BATAS_FOTO = 16;
const rpcAdmin = async (nama, isi) =>
  (await dbAdmin(`rpc/${nama}`, { metode: "POST", isi })).data;
const segarkan = (pesan) => {
  revalidatePath("/admin", "layout");
  return { pesan };
};

/* Yang mengisi formulir, tidak perlu punya akun */

// Dari link umum /isi: kodenya baru dibuat saat pertama kali menyimpan
export async function mulaiFormulir() {
  const { data } = await db("rpc/mulai_formulir", { metode: "POST" });
  return KODE.test(data)
    ? { kode: data }
    : { galat: "Formulirnya sedang ramai. Coba beberapa menit lagi." };
}

export async function izinFotoFormulir({ kode, ukuran }) {
  if (!KODE.test(kode)) return GAGAL;
  const hasil = await fungsi("formulir", { kode, ukuran });
  return hasil?.url
    ? { url: hasil.url, berkas: hasil.berkas }
    : { galat: "Foto belum bisa diunggah. Coba lagi." };
}

export async function simpanFormulir(_, isi) {
  const kode = teks(isi, "kode");
  if (!KODE.test(kode)) return GAGAL;
  const kirim = teks(isi, "simpan") !== "ya";
  const whatsapp = nomorWa(teks(isi, "whatsapp", 30));
  if (whatsapp === null) return WA_SALAH;
  const email = teks(isi, "email", 254).toLowerCase();
  const salah = email && (await cekEmail(email));
  if (salah) return { galat: salah };
  isi.set("slug", "baru");
  // Yang disimpan dulu boleh kelebihan foto, dirapikan sebelum dikirim
  const { baris, galat } = bacaUndangan(
    isi,
    kirim
      ? batasFotoTema(await ambilKatalog(), teks(isi, "tema_id"))
      : BATAS_FOTO,
  );
  if (galat) return { galat };
  const u = tanpaPengganti(baris);
  const nama = teks(isi, "nama", 80);
  // Isinya diperiksa database: hanya template yang ada, dan ya atau tidak
  let tambahan = null;
  try {
    tambahan = JSON.parse(teks(isi, "tambahan", 2000) || "{}");
  } catch {
    // Dianggap tidak memilih apa pun
  }
  const kurang = [
    !nama && "nama kamu",
    !whatsapp && "nomor WhatsApp",
    ...kurangData(u),
  ].filter(Boolean);
  const lengkap = !kurang.length;
  const { data } = await db("rpc/simpan_formulir", {
    metode: "POST",
    isi: {
      p_kode: kode,
      p: {
        nama,
        whatsapp,
        email,
        permintaan: teks(isi, "permintaan", 1500),
        tambahan: tambahan ?? {},
        isi: {
          tema_id: u.tema_id,
          lagu_id: u.lagu_id,
          wanita: u.wanita,
          pria: u.pria,
          tanggal_acara: u.tanggal_acara,
          isi: u.isi,
        },
      },
      p_kirim: kirim && lengkap,
    },
  });
  if (data === "diterapkan")
    return { galat: "Undangannya sudah disusun admin. Chat admin, ya." };
  if (data !== "ok") return GAGAL;
  if (!kirim) return { pesan: "Tersimpan. Lanjutkan kapan saja." };
  if (!lengkap)
    return {
      galat: `Sudah disimpan, tapi belum lengkap. Isi dulu ${sebut(kurang)}.`,
    };
  const { admin, tema } = await ambilKatalog();
  return {
    pesan: "Terkirim.",
    wa: tautanWhatsApp(
      admin.find((a) => a.whatsapp)?.whatsapp,
      pesanFormulir({
        u,
        nama,
        permintaan: teks(isi, "permintaan", 1500),
        tambahan,
        tema: tema.find((t) => t.id === u.tema_id)?.nama,
        situs: SITUS_TAMU,
      }),
    ),
  };
}

// Pelanggan yang sudah masuk langsung mendapat formulirnya sendiri
export async function mintaFormulir(_, isi) {
  const { data } = await rpcSaya("minta_formulir", {
    p_tema: teks(isi, "tema_id", 60),
  });
  if (!data)
    return {
      galat:
        "Masih ada 5 formulir yang belum dikerjakan admin. Tunggu dulu, ya.",
    };
  redirect(`/isi/${data}`);
}

/* Pratinjau yang dibuka pemesan dari linknya */

const HASIL_TANGGAPAN = {
  kosong: { galat: "Tulis dulu apa yang mau diubah." },
  tayang: { galat: "Undangannya sudah tayang. Kabari admin lewat WhatsApp." },
  sering: {
    galat: "Sudah terlalu sering hari ini. Kabari admin lewat WA, ya.",
  },
};

export async function tanggapiPratinjau(_, isi) {
  const kode = teks(isi, "kode");
  if (!KODE.test(kode)) return GAGAL;
  const cocok = teks(isi, "cocok") === "ya";
  const { data } = await db("rpc/tanggapi_pratinjau", {
    metode: "POST",
    isi: { p_kode: kode, p_cocok: cocok, p_isi: teks(isi, "isi", 1500) },
  });
  if (data !== "ok") return HASIL_TANGGAPAN[data] ?? GAGAL;
  revalidatePath(`/lihat/${kode}`);
  revalidatePath("/admin", "layout");
  return {
    pesan: cocok
      ? "Terima kasih. Admin sudah dikabari."
      : "Terkirim. Admin akan merevisinya.",
  };
}

/* Admin */

// tindakan: "kirim" saat linknya dikirim, "selesai" saat revisinya beres
export async function aturPratinjau(_, isi) {
  const id = teks(isi, "id");
  const tindakan = teks(isi, "tindakan");
  if (!UUID.test(id)) return GAGAL;
  const hasil = await rpcAdmin("atur_pratinjau", {
    p_undangan: id,
    p_tindakan: tindakan,
  });
  return hasil === "ok"
    ? segarkan(
        tindakan === "selesai" ? "Ditandai sudah direvisi." : "Tersimpan.",
      )
    : GAGAL;
}

export async function terapkanFormulir(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const { data } = await dbAdmin(`formulir?select=isi&id=eq.${id}`);
  const f = data?.[0]?.isi;
  if (!f) return GAGAL;
  const { tema } = await ambilKatalog();
  const siap = tema.filter((t) => t.siap);
  const undangan = await rpcAdmin("terapkan_formulir", {
    p_id: id,
    p: {
      tema_id: (siap.find((t) => t.id === f.tema_id) ?? siap[0]).id,
      lagu_id: UUID.test(f.lagu_id) ? f.lagu_id : "",
      wanita: String(f.wanita ?? "").slice(0, 20) || NAMA_KOSONG.wanita,
      pria: String(f.pria ?? "").slice(0, 20) || NAMA_KOSONG.pria,
      tanggal_acara: /^\d{4}-\d{2}-\d{2}$/.test(f.tanggal_acara)
        ? f.tanggal_acara
        : TANGGAL_KOSONG,
      // Dirapikan sekali lagi, karena formulirnya bisa diisi siapa saja
      isi: rapikanIsi(f.isi ?? {}, BATAS_FOTO),
    },
  });
  if (!undangan) return GAGAL;
  revalidatePath("/admin", "layout");
  redirect(`/admin/undangan/${undangan}/edit`);
}

export async function hapusFormulir(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  return (await rpcAdmin("hapus_formulir", { p_id: id })) === "ok"
    ? segarkan("Formulir dihapus.")
    : GAGAL;
}

const HASIL_TERBIT = {
  tanpa_foto: "Foto sampulnya belum ada. Tambahkan lewat Edit undangan.",
  belum_lengkap: "Nama panggilan dan tanggal acaranya belum diisi.",
  berubah: "Totalnya baru saja berubah. Muat ulang halaman ini.",
  nominal: "Nominalnya ditulis angka saja.",
  batal: "Pesanan ini sudah dibatalkan.",
};

// Nominalnya dicatat sebagai uang masuk, lalu undangannya langsung aktif
export async function terbitkanUndangan(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const lunas = teks(isi, "lunas") === "ya";
  const nominal = lunas ? 0 : angka(isi, "nominal", 0, 100000000);
  if (nominal === null) return { galat: HASIL_TERBIT.nominal };
  if (!lunas && isi.get("dibayar") !== "ya")
    return { galat: "Centang dulu kalau uangnya sudah diterima." };
  const { data } = await dbAdmin(`undangan?select=isi&id=eq.${id}`);
  const u = data?.[0]?.isi;
  if (!u) return GAGAL;
  if (!acaraSiap(u.acara).length || !u.tempat?.nama)
    return { galat: "Jam acara dan nama tempatnya belum diisi." };
  const hasil = await dbAdmin("rpc/terbitkan_admin", {
    metode: "POST",
    isi: {
      p_undangan: id,
      p_nominal: nominal,
      p_metode: teks(isi, "metode", 60),
    },
  });
  if (hasil.data === "ok") {
    revalidatePath("/user", "layout");
    return segarkan("Undangan sudah tayang.");
  }
  const sebab = hasil.data ?? hasil.pesan?.split("terbit:")[1];
  return { galat: HASIL_TERBIT[sebab] ?? GAGAL.galat };
}

const HASIL_SERAH = {
  ok: { pesan: "Sudah masuk ke akunnya." },
  sudah: { galat: "Undangan ini sudah ada di akun pelanggan." },
  belum_lunas: { galat: "Publikasikan dulu undangannya." },
  belum_akun: {
    galat: "Email itu belum punya akun Reka. Pakai link serah terima di bawah.",
  },
};

export async function serahkanUndangan(_, isi) {
  const id = teks(isi, "id");
  const email = teks(isi, "email", 254);
  if (!UUID.test(id) || !email) return GAGAL;
  const hasil = await rpcAdmin("serahkan_undangan", {
    p_undangan: id,
    p_email: email,
  });
  if (hasil !== "ok") return HASIL_SERAH[hasil] ?? GAGAL;
  revalidatePath("/user", "layout");
  return segarkan(HASIL_SERAH.ok.pesan);
}

export async function linkSerah(_, isi) {
  const id = teks(isi, "id");
  if (!UUID.test(id)) return GAGAL;
  const kode = await rpcAdmin("buat_kode_serah", { p_undangan: id });
  return kode
    ? { pesan: "Linknya siap.", alamat: `${SITUS_TAMU}/terima/${kode}` }
    : GAGAL;
}

/* Pelanggan yang menerima undangannya */

export async function terimaUndangan(_, isi) {
  const kode = teks(isi, "kode");
  if (!KODE.test(kode)) return GAGAL;
  const { data } = await rpcSaya("terima_undangan", { p_kode: kode });
  if (!data)
    return { galat: "Link ini sudah dipakai atau tidak berlaku lagi." };
  revalidatePath("/", "layout");
  redirect(`/user/undangan/${data}`);
}
