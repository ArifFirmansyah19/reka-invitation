import { rupiah } from "./paket";
import { hariJakarta, uraiTanggal } from "./tanggal";

// Sama dengan app_private.harga_promo di database. Yang menentukan tagihan
// tetap database, di sini hanya untuk ditampilkan.
export function hargaPromo(harga, { jenis, nilai }) {
  const jadi =
    jenis === "persen"
      ? Math.round((harga * (100 - nilai)) / 100)
      : jenis === "potongan"
        ? harga - nilai
        : nilai;
  return Math.min(harga, Math.max(1000, jadi));
}

export const promoJalan = (promo, hari = hariJakarta()) =>
  promo.filter((p) => p.aktif && p.mulai <= hari && p.selesai >= hari);

const kena = (p, idKelas, idTema) =>
  p.lingkup === "semua" ||
  p.sasaran.includes(p.lingkup === "kelas" ? idKelas : idTema);

// Harga satu kelas atau satu tema setelah promo yang paling murah
export function tarif(kelas, promo, idTema) {
  const terbaik = promo
    .filter((p) => !p.kode && kena(p, kelas.id, idTema))
    .map((p) => ({ harga: hargaPromo(kelas.harga, p), promo: p }))
    .filter((x) => x.harga < kelas.harga)
    .sort((a, b) => a.harga - b.harga)[0];
  return {
    kelas: { id: kelas.id, nama: kelas.nama, batas_foto: kelas.batas_foto },
    normal: kelas.harga,
    harga: terbaik?.harga ?? kelas.harga,
    promo: terbaik && {
      nama: terbaik.promo.nama,
      selesai: terbaik.promo.selesai,
    },
  };
}

export const tulisPotongan = ({ jenis, nilai }) =>
  jenis === "persen"
    ? `hemat ${nilai}%`
    : jenis === "potongan"
      ? `potongan ${rupiah(nilai)}`
      : `jadi ${rupiah(nilai)}`;

export function tulisCakupan({ lingkup, sasaran }, kelas, tema) {
  if (lingkup === "semua") return "semua tema";
  const nama = (lingkup === "kelas" ? kelas : tema)
    .filter((x) => sasaran.includes(x.id))
    .map((x) => x.nama);
  if (!nama.length || nama.length > 3) return "tema pilihan";
  return `${lingkup === "kelas" ? "paket" : "tema"} ${nama.join(", ")}`;
}

// "26 Desember", tahunnya sudah jelas
export const tanggalPendek = (iso) =>
  uraiTanggal(iso).pendek.replace(/ \d{4}$/, "");
