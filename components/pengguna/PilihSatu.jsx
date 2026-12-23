"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { KOLOM } from "@/components/admin/gaya";

// Pilihan undangan, yang terbaru di atas. Tidak tampil kalau cuma ada satu.
export default function PilihSatu({ undangan, dipilih, bagian }) {
  const router = useRouter();
  const [proses, mulai] = useTransition();
  if (undangan.length < 2) return null;
  return (
    <label className="mb-4 block font-semibold lg:max-w-md">
      Undangan
      <select
        value={dipilih}
        disabled={proses}
        onChange={(e) =>
          mulai(() =>
            router.push(
              `/user/tamu?undangan=${e.target.value}&lihat=${bagian}`,
            ),
          )
        }
        className={`mt-1.5 font-normal ${KOLOM}`}
      >
        {undangan.map((u) => (
          <option key={u.id} value={u.id}>
            {u.pasangan}
          </option>
        ))}
      </select>
    </label>
  );
}
