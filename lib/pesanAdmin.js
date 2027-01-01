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

const TAMBAHAN_NAMA = (t) =>
  [
    t?.booth?.length && `RekaBooth (${t.booth.length} template)`,
    t?.suara && "RekaVoice",
    t?.galeri && "GaleryManten",
  ].filter(Boolean);
export const sebutTambahan = (t) => TAMBAHAN_NAMA(t).join(", ");

// Mengirim link pratinjau ke pemesan. revisi: linknya sama, isinya sudah diubah
export const pesanPratinjau = ({ nama, pasangan, alamat, revisi }) =>
  revisi
    ? `Halo ${nama}, revisi undangan ${pasangan} sudah selesai. Linknya masih sama:\n${alamat}\n\nKalau sudah pas, tekan Beri tanggapan, lalu Sudah cocok, ya.`
    : `Halo ${nama}, undangan ${pasangan} sudah bisa dilihat di sini:\n${alamat}\n\nCek nama, tanggal, alamat, dan fotonya. Ada yang mau diubah? Tekan Beri tanggapan di halaman itu. Linknya tetap sama setelah direvisi.`;

// Sama, tapi dari formulir. Aslinya sudah tersimpan di menu Formulir admin.
export const pesanFormulir = ({ u, nama, permintaan, tambahan, tema, situs }) =>
  jadikan(
    [
      `Halo Admin Reka, saya ${nama}. Saya minta dibuatkan undangan, ini datanya:`,
      "",
      tema && `*Tema ${tema}*`,
      tema && "",
      ...isiData(u),
      ...(sebutTambahan(tambahan)
        ? ["", "*Tambahan*", sebutTambahan(tambahan)]
        : []),
      ...(permintaan ? ["", `*Permintaan*`, permintaan.slice(0, 400)] : []),
      "",
      `Sudah tersimpan di Reka: ${adaDiReka(u.isi)}.`,
      `${situs}/admin/formulir`,
    ].filter((x) => x !== false && x !== undefined),
  );
