// Angka pemakaian tiap tema di halaman detail.
// Setelah database siap, isi fungsi ini dengan hitungan asli: jumlah undangan
// tayang yang memakai tema, dan jumlah tamu yang membukanya. Jangan diisi angka
// karangan, karena pengunjung menganggapnya fakta.
export async function ambilStatistik() {
  return { undangan: 0, tamu: 0 };
}

export const angka = (nilai) =>
  String(nilai).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
