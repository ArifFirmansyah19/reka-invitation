import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Kepala, Kosong } from "@/components/admin/Bagian";
import { DAFTAR } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { ambilUndanganSaya } from "@/lib/pengguna";
import { uraiTanggal } from "@/lib/tanggal";

export const metadata = { title: "RekaBooth, Reka" };

export default async function Halaman() {
  const undangan = (await ambilUndanganSaya()).filter(
    (u) => u.status_pesanan !== "batal",
  );
  if (undangan.length === 1) redirect(`/user/undangan/${undangan[0].id}/booth`);
  return (
    <>
      <Kepala judul="RekaBooth">
        {undangan.length > 0 && "Pilih undangan yang mau dipasangi photobooth."}
      </Kepala>
      {undangan.length === 0 && (
        <Kosong>
          RekaBooth dipasang di undangan. Buat undanganmu dulu, ya.
        </Kosong>
      )}
      <ul className={undangan.length ? DAFTAR : ""}>
        {undangan.map((u) => (
          <li key={u.id} className="border-b border-garis">
            <Link
              href={`/user/undangan/${u.id}/booth`}
              className={`flex items-center gap-4 py-4 hover:text-ceri ${FOKUS}`}
            >
              <span className="min-w-0">
                <span className="block text-lg leading-snug font-bold wrap-anywhere">
                  {u.pasangan}
                </span>
                <span className="block text-redup">
                  {uraiTanggal(u.tanggal_acara).pendek}
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                size={20}
                className="ml-auto shrink-0 text-redup"
              />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
