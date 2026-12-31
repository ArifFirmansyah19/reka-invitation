const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const TANGGAL_CONTOH = "2027-02-20";
// Draf yang tanggalnya belum diisi. Jauh di depan, jadi tidak pernah dianggap
// lewat dan data tamunya tidak ikut terhapus.
export const TANGGAL_KOSONG = "9999-12-31";
const BELUM = "Tanggal belum diisi";

// Terima "2027-02-20". Dihitung manual supaya hasil di server dan browser sama.
export function uraiTanggal(iso) {
  const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const [, tahun, bulan, hari] = cocok ?? [null, "2027", "02", "20"];
  const utc = Date.UTC(Number(tahun), Number(bulan) - 1, Number(hari));
  const pendek = `${Number(hari)} ${BULAN[Number(bulan) - 1]} ${tahun}`;
  if (iso === TANGGAL_KOSONG)
    return {
      utc,
      pendek: BELUM,
      panjang: BELUM,
      angka: ["00", "00", "00"],
      titik: "00 . 00 . 0000",
    };
  return {
    utc,
    pendek,
    panjang: `${HARI[new Date(utc).getUTCDay()]}, ${pendek}`,
    angka: [hari, bulan, tahun.slice(2)],
    titik: [hari, bulan, tahun].join(" . "),
  };
}

export function hitungMundur(utc, sekarang) {
  const d = new Date(sekarang);
  const hariIni = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const selisih = Math.round((utc - hariIni) / 86400000);
  if (selisih > 0) return `${selisih} hari lagi`;
  return selisih === 0 ? "Hari ini" : "Acara sudah berlangsung";
}

// Tanggal di Jakarta untuk sebuah waktu, misalnya "2026-12-23"
export const hariJakarta = (waktu = Date.now()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(waktu),
  );

// Misalnya "30 Des, 10.48"
export const waktuJakarta = (waktu) =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(waktu));

export const sisaHari = (iso) =>
  Math.round((Date.parse(iso) - Date.parse(hariJakarta())) / 86400000);

// 14 tanggal terakhir, dari yang paling lama
export const duaMinggu = () =>
  Array.from({ length: 14 }, (_, i) =>
    new Date(Date.parse(hariJakarta()) + (i - 13) * 86400000)
      .toISOString()
      .slice(0, 10),
  );
