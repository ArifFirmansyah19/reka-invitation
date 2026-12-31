import { redirect } from "next/navigation";

// Alamat ini dipakai notifikasi bukti bayar
export default function Halaman() {
  redirect("/admin/pembayaran/pelanggan");
}
