import { uraiTanggal } from "./tanggal";

const jam = (a) =>
  a.mulai
    ? `, ${a.mulai}${a.selesai ? ` sampai ${a.selesai}` : ""}`.replaceAll(
        ":",
        ".",
      )
    : "";

const orang = (sebutan, panggilan, o = {}) =>
  [
    `*Mempelai ${sebutan}*`,
    `${o.lengkap || panggilan} (${panggilan})`,
    o.keluarga,
    o.instagram && `Instagram: ${o.instagram}`,
  ].filter(Boolean);

// Pesan WhatsApp berisi data undangan, untuk pelanggan yang minta dibuatkan.
// Nomor rekening dan fotonya cukup dilihat admin di Reka, tidak ikut di pesan.
export function pesanData({ u, tema, situs }) {
  const { isi, pesanan } = u;
  const foto = [
    isi.foto?.utama,
    isi.foto?.wanita,
    isi.foto?.pria,
    ...(isi.foto?.galeri ?? []),
  ].filter(Boolean).length;
  const adaDiReka = [
    `${foto} foto`,
    isi.cerita?.length && `${isi.cerita.length} cerita`,
    isi.amplop?.length && `${isi.amplop.length} rekening hadiah`,
  ].filter(Boolean);
  return [
    "Halo, saya minta dibuatkan undangan. Datanya sudah saya isi di Reka.",
    "",
    `*Pesanan nomor ${pesanan.nomor}*`,
    `Tema ${tema}, paket ${pesanan.paket_nama}`,
    "",
    ...orang("wanita", u.wanita, isi.wanita),
    "",
    ...orang("pria", u.pria, isi.pria),
    "",
    "*Acara*",
    uraiTanggal(u.tanggal_acara).panjang,
    ...(isi.acara ?? []).map(
      (a) =>
        `${a.nama}${a.tanggal ? `, ${uraiTanggal(a.tanggal).pendek}` : ""}${jam(a)}${a.mulai ? ` ${isi.zona ?? "WIB"}` : ""}${a.tempat ? `, di ${a.tempat}` : ""}`,
    ),
    isi.tempat?.nama,
    isi.tempat?.alamat,
    "",
    `Sudah ada di Reka: ${adaDiReka.join(", ")}.`,
    `${situs}/admin/undangan/${u.id}`,
  ]
    .filter((x) => x !== undefined && x !== null)
    .join("\n");
}
