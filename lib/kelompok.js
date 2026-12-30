// Tema yang hiasannya bunga, dari suasana mana pun. Halamannya /tema?isi=bunga.
export const BERBUNGA = ["bunga", "ronce", "seulanga", "tamansari"];

// Mengelompokkan tema menurut kategorinya, urutannya mengikuti urutan tema
export function kelompokTema(semua) {
  const peta = new Map();
  for (const tema of semua) {
    const nama = tema.kategori || "Lainnya";
    if (!peta.has(nama)) peta.set(nama, []);
    peta.get(nama).push(tema);
  }
  return [...peta]
    .map(([nama, isi]) => ({
      nama,
      id: nama
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
      isi,
    }))
    .sort((a, b) => b.isi.length - a.isi.length);
}
