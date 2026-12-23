import { Play } from "lucide-react";
import { DAFTAR } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";

const lama = (d) => (d < 60 ? `${d} detik` : "1 menit");

// Rekamannya ada di Drive pemilik undangan, jadi diputar dari sana
export default function DaftarSuara({ pesan }) {
  return (
    <ul className={DAFTAR}>
      {pesan.map((p) => (
        <li key={p.id} className="border-b border-garis">
          <a
            href={`https://drive.google.com/file/d/${p.drive_id}/view`}
            target="_blank"
            rel="noreferrer"
            className={`flex items-center gap-4 py-3 hover:text-ceri ${FOKUS}`}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ceri-muda text-ceri">
              <Play
                aria-label="Dengarkan di Google Drive"
                size={19}
                fill="currentColor"
                className="ml-0.5"
              />
            </span>
            <span className="min-w-0">
              <span className="block font-bold wrap-anywhere">
                {p.nama.replace(/\.wav$/, "")}
              </span>
              <span className="block text-sm text-redup">
                {lama(p.detik)},{" "}
                {uraiTanggal(hariJakarta(p.dibuat_pada)).pendek}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
