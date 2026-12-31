// Isian Studio yang belum disimpan, dicatat di perangkat ini supaya tidak hilang
// kalau aplikasinya tertutup. Satu catatan untuk tiap akun, berlaku 1 jam.
import { bacaKerja, buangKerja, tulisCatatan } from "./draf";

const UMUR = 60 * 60 * 1000;
const KUNCI = "reka-kerja";

export const tulisKerja = (d) => tulisCatatan({ ...d, waktu: Date.now() });
export const hapusKerja = () => buangKerja();

export async function ambilKerja() {
  const d = await bacaKerja();
  if (!d) return null;
  if (Date.now() - d.waktu < UMUR) return d;
  await buangKerja();
  return null;
}

// Studio yang sedang terbuka menandai dirinya, supaya tab lain tidak menawarkan
// pemulihan untuk pekerjaan yang masih berjalan. Hasilnya fungsi pelepas.
export function tandaiKerja() {
  let lepas = () => {};
  navigator.locks
    ?.request(
      KUNCI,
      { mode: "shared" },
      () =>
        new Promise((beres) => {
          lepas = beres;
        }),
    )
    .catch(() => {});
  return () => lepas();
}
export async function sedangDikerjakan() {
  const { held = [] } = (await navigator.locks?.query?.()) ?? {};
  return held.some((k) => k.name === KUNCI);
}
