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

// Terima "2027-02-20". Dihitung manual supaya hasil di server dan browser sama.
export function uraiTanggal(iso) {
  const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const [, tahun, bulan, hari] = cocok ?? [null, "2027", "02", "20"];
  const utc = Date.UTC(Number(tahun), Number(bulan) - 1, Number(hari));
  const pendek = `${Number(hari)} ${BULAN[Number(bulan) - 1]} ${tahun}`;
  return {
    utc,
    pendek,
    panjang: `${HARI[new Date(utc).getUTCDay()]}, ${pendek}`,
    angka: [hari, bulan, tahun.slice(2)],
  };
}

export function hitungMundur(utc, sekarang) {
  const d = new Date(sekarang);
  const hariIni = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const selisih = Math.round((utc - hariIni) / 86400000);
  if (selisih > 0) return `${selisih} hari lagi`;
  return selisih === 0 ? "Hari ini" : "Acara sudah berlangsung";
}
