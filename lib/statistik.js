import "server-only";

import { TANDA_KATALOG } from "./katalog";
import { db } from "./supabase";

// Hitungan asli dari database: undangan yang pernah tayang memakai tema ini,
// dan tamu yang membukanya.
export async function ambilStatistik(idTema) {
  const { data } = await db("rpc/statistik_tema", {
    next: { revalidate: 300, tags: [TANDA_KATALOG] },
  });
  const baris = data?.find((b) => b.tema_id === idTema);
  return { undangan: baris?.undangan ?? 0, tamu: baris?.tamu ?? 0 };
}

export const angka = (nilai) =>
  String(nilai).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
