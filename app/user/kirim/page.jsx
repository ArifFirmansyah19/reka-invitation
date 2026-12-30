import { redirect } from "next/navigation";

// Alamat lama, sekarang jadi menu WA Blast
export default function Halaman() {
  redirect("/user/blast");
}
