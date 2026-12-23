import { redirect } from "next/navigation";

// Alamat lama, sekarang jadi satu dengan halaman Tamu
export default async function Halaman({ params }) {
  redirect(`/user/tamu?undangan=${(await params).id}`);
}
