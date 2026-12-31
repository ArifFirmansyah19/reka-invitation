import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Status } from "@/components/admin/Bagian";
import { FOKUS } from "@/components/landing/gaya";
import { uraiTanggal } from "@/lib/tanggal";

// Kartu undangan untuk dipilih dulu sebelum masuk ke RekaBooth, WA Blast, dan
// lainnya. tujuan(u): alamatnya. ket(u): satu baris tambahan. status: tampilkan
// aktif atau drafnya.
export default function PilihUndangan({ undangan, tujuan, ket, status }) {
  return (
    <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
      {undangan.map((u) => (
        <li key={u.id}>
          <Link
            href={tujuan(u)}
            className={`flex items-center gap-4 rounded-2xl bg-white p-3 transition-colors hover:bg-ceri-muda active:bg-ceri-muda lg:border lg:border-garis ${FOKUS}`}
          >
            <span
              className="h-26 w-20 shrink-0 rounded-xl"
              style={{ background: u.latar }}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
                {u.pasangan}
              </span>
              <span className="mt-1 block text-redup">
                {uraiTanggal(u.tanggal_acara).panjang}
              </span>
              {status && (
                <span className="mt-2 block">
                  <Status id={u.keadaan === "aktif" ? "aktif" : "draf"} />
                </span>
              )}
              {ket?.(u) && (
                <span className="mt-1 block font-semibold text-hijau-tua">
                  {ket(u)}
                </span>
              )}
            </span>
            <ChevronRight
              aria-hidden="true"
              size={22}
              className="mr-1 shrink-0 text-redup"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
