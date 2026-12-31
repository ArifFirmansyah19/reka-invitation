import { NAMA_KOSONG } from "./kosong";
import { URUTAN_ANAK, tulisKeluarga } from "./keluarga";
import { besarAwal } from "./nama";
import { cekWarna } from "./palet";
import { petaAman } from "./peta";
import { bacaSosial } from "./sosial";
import { SIARAN_MAKS, daftarSiaran } from "./siaran";
import { rapikanSuntingan } from "./suntingan";
import { rapikanSusun } from "./susun";
import { TANGGAL_KOSONG } from "./tanggal";

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Pemeriksa isian formulir, dipakai halaman admin, halaman pengguna, dan
// halaman coba di browser. Jangan menaruh rahasia di file ini.

export const GAGAL = { galat: "Belum tersimpan. Coba lagi." };

export const teks = (isi, nama, maks = 200) =>
  String(isi.get(nama) ?? "")
    .trim()
    .slice(0, maks);
export const angka = (isi, nama, min, maks) => {
  const n = Number(teks(isi, nama));
  return Number.isInteger(n) && n >= min && n <= maks ? n : null;
};
export const centang = (isi, nama) => isi.get(nama) === "ya";

// 0812-3456-7890 menjadi 6281234567890. null berarti nomornya salah.
export function nomorWa(nilai) {
  const angkaSaja = nilai.replace(/\D/g, "").replace(/^(620|0|(?=8))/, "62");
  if (!angkaSaja) return "";
  return /^62\d{8,13}$/.test(angkaSaja) ? angkaSaja : null;
}
export const WA_SALAH = {
  galat: "Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.",
};

export const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

// Foto yang diunggah admin, foto di folder pengguna, atau foto contoh Reka
export const FOTO_ISI =
  /^(([0-9a-f-]{36}\/)?[0-9a-f-]{36}\.jpg|\/foto\/[a-z]+\.webp)$/;

export const daftarFoto = (isi) => {
  const f = isi?.foto ?? {};
  return [
    ...[f.utama, f.wanita, f.pria, ...(f.galeri ?? [])].flatMap((x) => [
      x?.url,
      x?.asli?.url,
    ]),
    ...rapikanAmplop(isi?.amplop).map((a) => a.gambar),
  ].filter(Boolean);
};

// Berkas lama yang tidak dipakai lagi. Foto contoh di folder public dibiarkan.
export const fotoBuangan = (lama, baru) => {
  const dipakai = daftarFoto(baru);
  return daftarFoto(lama).filter(
    (f) => !f.startsWith("/") && !dipakai.includes(f),
  );
};

const INSTAGRAM = /^[\w.]{1,30}$/;
const WARNA_BUSANA = /^#[0-9a-f]{6}$/i;

// Hanya link https yang boleh tampil sebagai tombol di undangan
export function tautanAman(nilai) {
  try {
    const url = new URL(nilai);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

// Bagian yang boleh dikosongkan. Dipakai saat menyimpan dan sekali lagi saat
// ditampilkan, karena isinya dibaca tamu.
export function rapikanTambahan(m) {
  const ig = (o) => {
    const nama = bacaSosial("instagram", pendek(o?.instagram, 200)) ?? "";
    return INSTAGRAM.test(nama) ? nama : "";
  };
  return {
    instagram: { wanita: ig(m?.wanita), pria: ig(m?.pria) },
    kutipan: {
      teks: pendek(m?.kutipan?.teks, 400),
      sumber: pendek(m?.kutipan?.sumber, 80),
      arab: pendek(m?.kutipan?.arab, 700),
      tampil: ["arab", "teks"].includes(m?.kutipan?.tampil)
        ? m.kutipan.tampil
        : "keduanya",
    },
    turut: larik(m?.turut, 24)
      .map((t) => pendek(t, 80))
      .filter(Boolean),
    busana: {
      catatan: pendek(m?.busana?.catatan, 160),
      warna: larik(m?.busana?.warna, 5).filter((x) => WARNA_BUSANA.test(x)),
    },
    siaran: daftarSiaran(m?.siaran)
      .slice(0, SIARAN_MAKS)
      .map((s) => ({
        url: tautanAman(pendek(s.url, 300)),
        nama: pendek(s.nama, 30),
      }))
      .filter((s) => s.url),
    susun: rapikanSusun(m?.susun),
  };
}

const JAM = /^([01]\d|2[0-3])[.:][0-5]\d$/;
const pendek = (nilai, maks) =>
  typeof nilai === "string" ? nilai.trim().slice(0, maks) : "";
const jam = (nilai) => (JAM.test(nilai) ? nilai.replace(":", ".") : "");
const larik = (nilai, maks) =>
  (Array.isArray(nilai) ? nilai : []).slice(0, maks);
const satuFoto = (f) =>
  FOTO_ISI.test(f?.url)
    ? {
        url: f.url,
        y: Math.min(100, Math.max(0, Math.round(Number(f.y) || 0))),
        // Foto yang disunting menyimpan foto aslinya, supaya bisa diatur ulang
        ...(FOTO_ISI.test(f.asli?.url) &&
          rapikanSuntingan(f.sunting) && {
            asli: { url: f.asli.url },
            sunting: rapikanSuntingan(f.sunting),
          }),
      }
    : null;

// Rekening, dompet digital, dan QRIS untuk hadiah. Undangan lama menyimpan satu
// rekening saja, jadi bentuk itu dibaca juga.
export const AMPLOP_MAKS = 8;
export function rapikanAmplop(m) {
  return larik(Array.isArray(m) ? m : [m], AMPLOP_MAKS)
    .map((a) => {
      const umum = { bank: pendek(a?.bank, 40), nama: pendek(a?.nama, 80) };
      return a?.jenis === "qris"
        ? {
            jenis: "qris",
            ...umum,
            gambar: FOTO_ISI.test(a.gambar) ? a.gambar : "",
          }
        : { jenis: "nomor", ...umum, nomor: pendek(a?.nomor, 40) };
    })
    .filter((a) => a.nomor || a.gambar);
}

// Kalimat keluarganya disusun ulang dari nama orang tua kalau itu yang diisi
function rapikanKeluarga(siapa, o) {
  if (!o?.ortu)
    return {
      keluarga: pendek(o?.keluarga, 200),
      ...(o?.ortu === false && { ortu: false }),
    };
  const satu = (x) => ({
    nama: besarAwal(pendek(x?.nama, 60)),
    gelar: besarAwal(pendek(x?.gelar, 20)),
    mendiang: x?.mendiang === true,
    sembunyi: x?.sembunyi === true,
  });
  const ortu = {
    ke: URUTAN_ANAK.includes(o.ortu.ke) ? o.ortu.ke : "",
    ayah: satu(o.ortu.ayah),
    ibu: satu(o.ortu.ibu),
  };
  return { keluarga: tulisKeluarga(siapa, ortu), ortu };
}

// Pasangan tidak menulis pesan: tamu tetap tahu ini saran, bukan kewajiban
export const busanaSiap = (b) =>
  b?.warna?.length && !b.catatan
    ? { ...b, catatan: "Saran warna untuk bajumu. Yang lain juga boleh." }
    : b;

// Yang jamnya belum diisi tetap tersimpan, tapi belum tampil di undangan
export const acaraSiap = (acara) => larik(acara, 4).filter((a) => a?.mulai);

export function rapikanIsi(m, batasFoto) {
  const { instagram, ...tambahan } = rapikanTambahan(m);
  const orang = (siapa) => ({
    lengkap: besarAwal(pendek(m[siapa]?.lengkap, 80)),
    ...rapikanKeluarga(siapa, m[siapa]),
    instagram: instagram[siapa],
  });
  return {
    ...tambahan,
    wanita: orang("wanita"),
    pria: orang("pria"),
    ...(cekWarna(m.warna) && { warna: m.warna }),
    zona: ["WIB", "WITA", "WIT"].includes(m.zona) ? m.zona : "WIB",
    acara: larik(m.acara, 4)
      .map((a) => ({
        nama: pendek(a?.nama, 40),
        mulai: jam(a?.mulai),
        selesai: jam(a?.selesai),
        // Kosong berarti sama dengan tanggal dan tempat utama
        tanggal: TANGGAL.test(a?.tanggal) ? a.tanggal : "",
        tempat: pendek(a?.tempat, 100),
        alamat: pendek(a?.alamat, 200),
        peta: petaAman(a?.peta),
      }))
      .filter((a) => a.nama),
    tempat: {
      nama: pendek(m.tempat?.nama, 100),
      alamat: pendek(m.tempat?.alamat, 200),
      peta: petaAman(m.tempat?.peta),
    },
    cerita: larik(m.cerita, 8)
      .map((c) => ({
        waktu: pendek(c?.waktu, 20),
        judul: pendek(c?.judul, 80),
        isi: pendek(c?.isi, 500),
      }))
      .filter((c) => c.judul || c.isi),
    amplop: rapikanAmplop(m.amplop),
    foto: {
      utama: satuFoto(m.foto?.utama),
      wanita: satuFoto(m.foto?.wanita),
      pria: satuFoto(m.foto?.pria),
      galeri: larik(m.foto?.galeri, batasFoto).map(satuFoto).filter(Boolean),
    },
  };
}

// Membaca formulir EditorUndangan. Hasilnya { galat } atau { baris }. Nama dan
// tanggal boleh menyusul, tapi wajib ada sebelum undangannya tayang.
export function bacaUndangan(isi, batasFoto) {
  let mentah;
  try {
    mentah = JSON.parse(String(isi.get("isi")));
  } catch {
    return GAGAL;
  }
  const banyak = mentah?.foto?.galeri?.length ?? 0;
  if (banyak > batasFoto)
    return {
      galat: `Galerimu berisi ${banyak} foto, paket tema ini memuat ${batasFoto}. Kurangi dulu fotonya.`,
    };
  const lagu = teks(isi, "lagu_id");
  const baris = {
    slug: teks(isi, "slug", 60).toLowerCase(),
    tema_id: teks(isi, "tema_id"),
    lagu_id: UUID.test(lagu) ? lagu : null,
    wanita: besarAwal(teks(isi, "wanita", 20)) || NAMA_KOSONG.wanita,
    pria: besarAwal(teks(isi, "pria", 20)) || NAMA_KOSONG.pria,
    tanggal_acara: teks(isi, "tanggal") || TANGGAL_KOSONG,
    isi: rapikanIsi(mentah ?? {}, batasFoto),
  };
  if (!TANGGAL.test(baris.tanggal_acara))
    return { galat: "Tanggal acaranya belum benar." };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(baris.slug) || baris.slug.length < 3)
    return {
      galat:
        "Alamat undangan hanya boleh huruf kecil, angka, dan tanda hubung.",
    };
  return { baris };
}

export const SLUG_DIPAKAI = {
  galat: "Alamat undangan itu sudah dipakai. Pilih yang lain.",
};

export const BELUM_LENGKAP = {
  galat:
    "Nama panggilan dan tanggal acara wajib diisi sebelum undangannya tayang.",
};

export const HASIL_TAYANG = {
  belum_lengkap: BELUM_LENGKAP,
  aktif: { pesan: "Undangan sudah tayang." },
  menunggu: { pesan: "Undangan masuk daftar yang menunggu persetujuan." },
  menunggu_bayar: {
    pesan: "Undangan siap. Penayangannya menunggu pembayaran.",
  },
  belum_lunas: {
    galat: "Pesanan ini belum lunas. Catat pembayarannya dulu.",
  },
  tanpa_foto: { galat: "Unggah foto sampul dan simpan dulu sebelum tayang." },
  batal: { galat: "Pesanan ini sudah dibatalkan." },
};
