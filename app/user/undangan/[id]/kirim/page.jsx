import { redirect } from "next/navigation";

// Alamat lama, sekarang jadi menu WA Blast
export default async function Halaman({ params }) {
  redirect(`/user/blast?undangan=${(await params).id}`);
}
