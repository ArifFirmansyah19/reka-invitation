import "server-only";

import { cache } from "react";
import { db } from "./supabase";

export const KODE_PRATINJAU = /^[0-9a-f]{32}$/;

// Undangan buatan admin yang dilihat pemesannya lewat link, tanpa akun.
// null kalau linknya salah atau pesanannya dibatalkan.
export const bukaPratinjau = cache(async (kode) => {
  if (!KODE_PRATINJAU.test(kode)) return null;
  const { data, kode: galat } = await db("rpc/buka_pratinjau", {
    metode: "POST",
    isi: { p_kode: kode },
  });
  if (galat) throw new Error("Pratinjau belum bisa dibuka");
  return data;
});
