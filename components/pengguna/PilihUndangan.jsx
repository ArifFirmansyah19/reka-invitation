import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Kepala, Kosong, Status } from "@/components/admin/Bagian";
import { DAFTAR } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { statusSaya } from "./langkah";

export default function PilihUndangan({ undangan }) {
  return (
    <>
      <Kepala judul="Kirim WhatsApp">
        {undangan.length > 0 && "Pilih undangan yang mau dikirim ke tamu."}
      </Kepala>
      {undangan.length === 0 && (
        <Kosong>
          Belum ada undangan. Buat dulu, baru daftar tamunya bisa diisi.
        </Kosong>
      )}
      <ul className={undangan.length ? DAFTAR : ""}>
        {undangan.map((u) => (
          <li key={u.id} className="border-b border-garis">
            <Link
              href={`/user/undangan/${u.id}/kirim`}
              className={`flex items-center gap-4 py-4 hover:text-ceri ${FOKUS}`}
            >
              <span className="min-w-0">
                <span className="block text-lg leading-snug font-bold wrap-anywhere">
                  {u.pasangan}
                </span>
                <span className="block text-redup">
                  {u.tamu
                    ? `${u.terkirim} dari ${u.tamu} tamu sudah dikirimi`
                    : "Daftar tamu masih kosong"}
                </span>
              </span>
              <span className="ml-auto shrink-0">
                <Status id={statusSaya(u.keadaan, u.lunas_pada)} />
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
