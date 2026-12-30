import "server-only";

import { ambilKatalog } from "./katalog";

// Empat tema dengan suasana berbeda untuk contoh di peraganya
const beragam = (tema) => {
  const siap = tema.filter((t) => t.siap);
  const beda = siap.filter(
    (t, i) => siap.findIndex((x) => x.kategori === t.kategori) === i,
  );
  return [...beda, ...siap.filter((t) => !beda.includes(t))].slice(0, 4);
};

// Bahan peraga halaman Cara pesan, di website maupun di akun pelanggan
export async function bahanCaraPesan() {
  const { tema, bingkai, hargaBooth } = await ambilKatalog();
  const contoh = beragam(tema);
  return {
    tema: contoh,
    bingkai: bingkai.slice(0, 6),
    harga: (contoh[1] ?? contoh[0]).tarif.harga,
    hargaBooth,
  };
}
