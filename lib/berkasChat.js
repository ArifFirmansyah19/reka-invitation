// Foto dan dokumen yang boleh dikirim lewat chat
export const MAKS_BERKAS = 10 * 1024 * 1024;

const KANTOR = "application/vnd.openxmlformats-officedocument.";
const TIPE = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
  "application/msword": "doc",
  [`${KANTOR}wordprocessingml.document`]: "docx",
  "application/vnd.ms-excel": "xls",
  [`${KANTOR}spreadsheetml.sheet`]: "xlsx",
  "application/vnd.ms-powerpoint": "ppt",
  [`${KANTOR}presentationml.presentation`]: "pptx",
  "text/plain": "txt",
};

// Isian accept untuk tombol dokumen
export const DOKUMEN = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt";

// Windows tanpa Office sering tidak mengirim jenis filenya
export const tipeBerkas = (file) => {
  if (Object.hasOwn(TIPE, file.type)) return file.type;
  const akhiran = file.name.split(".").at(-1).toLowerCase();
  return Object.keys(TIPE).find((t) => TIPE[t] === akhiran) ?? "";
};

// Akhiran nama filenya, atau null kalau tidak boleh
export const batasBerkas = (tipe, ukuran) =>
  Object.hasOwn(TIPE, tipe) && ukuran > 0 && ukuran <= MAKS_BERKAS
    ? TIPE[tipe]
    : null;

export const tulisUkuran = (n) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;

export const alamatBerkasChat = (b, unduh) =>
  `/api/chat/berkas?${new URLSearchParams({ jalur: b.jalur, ...(unduh && { unduh: b.nama }) })}`;

// Sama dengan aturan di database: lewat 3 hari berkasnya dihapus otomatis
const UMUR = 3 * 864e5;
export const sisaBerkas = (waktu) => {
  const jam = Math.ceil((Date.parse(waktu) + UMUR - Date.now()) / 36e5);
  if (jam <= 1) return "Segera terhapus";
  return `Terhapus ${jam > 24 ? `${Math.ceil(jam / 24)} hari` : `${jam} jam`} lagi`;
};

// Satu per satu dengan jeda, supaya browser tidak menahannya
export async function unduhSemua(daftar) {
  for (const b of daftar) {
    const a = document.createElement("a");
    a.href = alamatBerkasChat(b, true);
    a.download = b.nama;
    document.body.append(a);
    a.click();
    a.remove();
    await new Promise((lanjut) => setTimeout(lanjut, 900));
  }
}

export const adalahFoto = (b) => b?.tipe?.startsWith("image/");
