import { redirect } from "next/navigation";

// Setelah naik kelas selesai, tidak ada lagi yang perlu diatur di sini
export default async function Halaman({ params }) {
  redirect(`/user/undangan/${(await params).id}`);
}
