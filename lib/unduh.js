// Menyimpan berkas buatan browser ke perangkat. Hanya di browser.
const iPhone = () =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  // iPad terbaru mengaku sebagai Mac
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

function lewatTautan(file) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// Di iPhone lewat menu Bagikan, supaya bisa dipilih Simpan ke File atau Foto
export async function simpanBerkas(isi, nama) {
  const file = new File([isi], nama, { type: isi.type });
  if (!iPhone() || !navigator.canShare?.({ files: [file] }))
    return lewatTautan(file);
  try {
    await navigator.share({ files: [file] });
  } catch (e) {
    // Batal memilih bukan kesalahan
    if (e.name !== "AbortError") lewatTautan(file);
  }
}
