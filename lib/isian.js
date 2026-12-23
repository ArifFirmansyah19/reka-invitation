import "server-only";

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Pemeriksa isian formulir, dipakai halaman admin dan halaman pengguna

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
  const angkaSaja = nilai.replace(/\D/g, "").replace(/^0/, "62");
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
  return [f.utama, f.wanita, f.pria, ...(f.galeri ?? [])]
    .map((x) => x?.url)
    .filter(Boolean);
};

// Berkas lama yang tidak dipakai lagi. Foto contoh di folder public dibiarkan.
export const fotoBuangan = (lama, baru) => {
  const dipakai = daftarFoto(baru);
  return daftarFoto(lama).filter(
    (f) => !f.startsWith("/") && !dipakai.includes(f),
  );
};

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
      }
    : null;

function rapikanIsi(m, batasFoto) {
  const orang = (o) => ({
    lengkap: pendek(o?.lengkap, 80),
    keluarga: pendek(o?.keluarga, 160),
  });
  return {
    wanita: orang(m.wanita),
    pria: orang(m.pria),
    zona: ["WIB", "WITA", "WIT"].includes(m.zona) ? m.zona : "WIB",
    acara: larik(m.acara, 4)
      .map((a) => ({
        nama: pendek(a?.nama, 40),
        mulai: jam(a?.mulai),
        selesai: jam(a?.selesai),
      }))
      .filter((a) => a.nama && a.mulai),
    tempat: {
      nama: pendek(m.tempat?.nama, 100),
      alamat: pendek(m.tempat?.alamat, 200),
    },
    cerita: larik(m.cerita, 8)
      .map((c) => ({
        waktu: pendek(c?.waktu, 20),
        judul: pendek(c?.judul, 80),
        isi: pendek(c?.isi, 500),
      }))
      .filter((c) => c.judul || c.isi),
    amplop: {
      bank: pendek(m.amplop?.bank, 40),
      nomor: pendek(m.amplop?.nomor, 40),
      nama: pendek(m.amplop?.nama, 80),
    },
    foto: {
      utama: satuFoto(m.foto?.utama),
      wanita: satuFoto(m.foto?.wanita),
      pria: satuFoto(m.foto?.pria),
      galeri: larik(m.foto?.galeri, batasFoto).map(satuFoto).filter(Boolean),
    },
  };
}

// Membaca formulir EditorUndangan. Hasilnya { galat } atau { baris }.
export function bacaUndangan(isi, batasFoto) {
  let mentah;
  try {
    mentah = JSON.parse(String(isi.get("isi")));
  } catch {
    return GAGAL;
  }
  const lagu = teks(isi, "lagu_id");
  const baris = {
    slug: teks(isi, "slug", 60).toLowerCase(),
    tema_id: teks(isi, "tema_id"),
    lagu_id: UUID.test(lagu) ? lagu : null,
    wanita: teks(isi, "wanita", 20),
    pria: teks(isi, "pria", 20),
    tanggal_acara: teks(isi, "tanggal"),
    isi: rapikanIsi(mentah ?? {}, batasFoto),
  };
  if (!baris.wanita || !baris.pria)
    return { galat: "Nama panggilan kedua mempelai wajib diisi." };
  if (!TANGGAL.test(baris.tanggal_acara))
    return { galat: "Tanggal acara belum diisi." };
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

export const HASIL_TAYANG = {
  aktif: { pesan: "Undangan sudah tayang." },
  menunggu: { pesan: "Undangan masuk daftar yang menunggu persetujuan." },
  menunggu_bayar: {
    pesan: "Undangan siap. Penayangannya menunggu pembayaran.",
  },
  belum_lunas: {
    galat: "Pesanan ini belum lunas. Catat pembayarannya dulu.",
  },
  tanpa_foto: { galat: "Unggah foto utama dan simpan dulu sebelum tayang." },
  batal: { galat: "Pesanan ini sudah dibatalkan." },
};
