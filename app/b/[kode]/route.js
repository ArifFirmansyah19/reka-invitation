import { redirect } from "next/navigation";
import { db } from "@/lib/supabase";

// Tujuan kode QR yang dicetak. Kodenya tidak ikut berubah kalau alamat
// undangannya diganti, jadi cetakan lama tetap bisa dipakai.
export async function GET(_, { params }) {
  const { kode } = await params;
  const { data } = /^[a-z0-9]{8}$/.test(kode)
    ? await db("rpc/slug_booth", { metode: "POST", isi: { p_kode: kode } })
    : {};
  redirect(`/booth/${data ?? "tidak-ada"}`);
}
