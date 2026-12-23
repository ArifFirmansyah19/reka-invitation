import { redirect } from "next/navigation";

// Alamat lama, sekarang jadi satu dengan halaman Tamu
export default function Halaman() {
  redirect("/user/tamu");
}
