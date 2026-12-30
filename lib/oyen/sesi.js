// Sesi tur yang dititipkan saat pengunjung membuka halaman lain lewat Oyen.
// Hanya di tab itu, sekali pakai, dan hangus setelah setengah jam.
const KUNCI = "reka-oyen-sesi";
const LAMA = 30 * 60 * 1000;

export function titipSesi(isi) {
  try {
    sessionStorage.setItem(
      KUNCI,
      JSON.stringify({ ...isi, waktu: Date.now() }),
    );
  } catch {}
}

export function lihatSesi() {
  try {
    const s = JSON.parse(sessionStorage.getItem(KUNCI));
    return s && Date.now() - s.waktu < LAMA && s.ke >= 0 ? s : null;
  } catch {
    return null;
  }
}

export function hapusSesi() {
  try {
    sessionStorage.removeItem(KUNCI);
  } catch {}
}
