import { redirect } from "next/navigation";

// Setelah pembayarannya diterima, templatenya sudah ada di halaman RekaBooth
export default async function Halaman({ params }) {
  redirect(`/user/undangan/${(await params).id}/booth`);
}
