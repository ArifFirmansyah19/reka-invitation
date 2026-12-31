import { TANGGAL_KOSONG } from "./tanggal";

// Draf boleh disimpan sebelum nama dan tanggalnya diisi. Kolomnya di database
// tidak boleh kosong, jadi dititipi nilai pengganti ini. Sama dengan
// app_private.belum_lengkap di database.
export const NAMA_KOSONG = {
  wanita: "Mempelai Wanita",
  pria: "Mempelai Pria",
};

const asli = (nilai, kosong) =>
  !nilai || nilai === kosong ? "" : String(nilai);

// Nilai pengganti dikembalikan jadi kosong, untuk formulir
export const tanpaPengganti = (u) => ({
  ...u,
  wanita: asli(u?.wanita, NAMA_KOSONG.wanita),
  pria: asli(u?.pria, NAMA_KOSONG.pria),
  tanggal_acara: asli(u?.tanggal_acara, TANGGAL_KOSONG),
});
