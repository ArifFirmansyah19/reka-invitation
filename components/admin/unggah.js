import { createContext } from "react";
import { siapkanFoto, siapkanLogo } from "@/lib/foto";
import { siapkanUnggahan } from "./aksi";

// File dikirim langsung dari browser ke Supabase, tidak lewat server website.
// Hasilnya nama file yang tersimpan.
export async function unggah(wadah, file) {
  const izin = await siapkanUnggahan({
    wadah,
    tipe: file.type,
    ukuran: file.size,
  });
  if (izin.galat) throw new Error(izin.galat);
  const res = await fetch(izin.url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  }).catch(() => null);
  if (!res?.ok)
    throw new Error("File belum terunggah. Cek internet, lalu coba lagi.");
  return izin.berkas;
}

// Foto dikecilkan dulu di browser. tampil adalah alamat sementaranya.
export async function unggahFoto(wadah, file) {
  const { url } = await siapkanFoto(file);
  const kecil = await fetch(url).then((res) => res.blob());
  return { berkas: await unggah(wadah, kecil), tampil: url };
}

// Cara menyimpan foto di formulir undangan. Halaman coba menggantinya dengan
// foto yang hanya ada di memori browser.
export const Pengunggah = createContext(unggahFoto);

// Hasilnya nama file yang tersimpan
export const unggahLogo = async (file) =>
  unggah("undangan", await siapkanLogo(file));
