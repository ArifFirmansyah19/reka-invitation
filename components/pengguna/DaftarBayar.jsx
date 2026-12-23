import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Kepala, Kosong, Status } from "@/components/admin/Bagian";
import { DAFTAR } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";

const keadaan = (u) =>
  u.status_pesanan === "batal"
    ? "batal"
    : u.lunas_pada
      ? "lunas"
      : u.bayar === "menunggu"
        ? "dicek"
        : u.bayar === "ditolak"
          ? "ditolak"
          : "belum";

export default function DaftarBayar({ undangan }) {
  return (
    <>
      <Kepala judul="Pembayaran" />
      {undangan.length === 0 && (
        <Kosong>Belum ada undangan yang perlu dibayar.</Kosong>
      )}
      <ul className={undangan.length ? DAFTAR : ""}>
        {undangan.map((u) => (
          <li key={u.id} className="border-b border-garis">
            <Link
              href={`/user/undangan/${u.id}/bayar`}
              className={`flex items-center gap-4 py-4 hover:text-ceri ${FOKUS}`}
            >
              <span className="min-w-0">
                <span className="block text-lg leading-snug font-bold wrap-anywhere">
                  {u.pasangan}
                </span>
                <span className="block text-redup">
                  {u.paket_nama},{" "}
                  <HargaCoret normal={u.harga_normal} harga={u.harga} />
                </span>
              </span>
              <span className="ml-auto shrink-0">
                <Status id={keadaan(u)} />
              </span>
              <ChevronRight
                aria-hidden="true"
                size={20}
                className="shrink-0 text-redup"
              />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
