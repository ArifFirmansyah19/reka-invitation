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

// Mempelai, acara, dan tempat, ditulis seperti pesan WhatsApp biasa
const isiData = (u) => {
  const { isi } = u;
  return [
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
  ];
};

const adaDiReka = (isi) => {
  const foto = [
    isi.foto?.utama,
    isi.foto?.wanita,
    isi.foto?.pria,
    ...(isi.foto?.galeri ?? []),
  ].filter(Boolean).length;
  return [
    `${foto} foto`,
    isi.cerita?.length && `${isi.cerita.length} cerita`,
    isi.amplop?.length && `${isi.amplop.length} rekening hadiah`,
  ]
    .filter(Boolean)
    .join(", ");
};

const jadikan = (baris) =>
  baris.filter((x) => x !== undefined && x !== null).join("\n");

// Pesan WhatsApp berisi data undangan, untuk pelanggan yang minta dibuatkan.
// Nomor rekening dan fotonya cukup dilihat admin di Reka, tidak ikut di pesan.
export const pesanData = ({ u, tema, situs }) =>
  jadikan([
    "Halo, saya minta dibuatkan undangan. Datanya sudah saya isi di Reka.",
    "",
    `*Pesanan nomor ${u.pesanan.nomor}*`,
    `Tema ${tema}, paket ${u.pesanan.paket_nama}`,
    "",
    ...isiData(u),
    "",
    `Sudah ada di Reka: ${adaDiReka(u.isi)}.`,
    `${situs}/admin/undangan/${u.id}`,
  ]);

// Sama, tapi dari formulir. Aslinya sudah tersimpan di menu Formulir admin.
export const pesanFormulir = ({ u, nama, permintaan, tema, situs }) =>
  jadikan(
    [
      `Halo Admin Reka, saya ${nama}. Saya minta dibuatkan undangan, ini datanya:`,
      "",
      tema && `*Tema ${tema}*`,
      tema && "",
      ...isiData(u),
      ...(permintaan ? ["", `*Permintaan*`, permintaan.slice(0, 400)] : []),
      "",
      `Sudah tersimpan di Reka: ${adaDiReka(u.isi)}.`,
      `${situs}/admin/formulir`,
    ].filter((x) => x !== false && x !== undefined),
  );
