"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { TombolAksi } from "@/components/admin/Formulir";
import { FOKUS } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";
import { rupiah } from "@/lib/paket";
import { naikKelas, pakaiTema } from "./aksi";

// Bilah di atas pratinjau: isi yang sama dilihat di tema mana pun, dan baru
// tersimpan setelah tombolnya ditekan.
export default function CobaTema({
  id,
  daftar,
  kini,
  dicoba,
  terkunci,
  catatan,
  pesanan,
}) {
  const router = useRouter();
  const [proses, mulai] = useTransition();
  const pilih = daftar.find((t) => t.id === dicoba);
  const nama = pilih?.nama;
  // Yang sudah lunas membayar selisihnya kalau kelasnya lebih tinggi
  const selisih =
    pilih && pesanan.lunas_pada ? pilih.tarif.normal - pesanan.harga_normal : 0;
  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-white pt-[env(safe-area-inset-top)] text-tinta shadow-[0_1px_12px_rgb(0_0_0/0.25)]">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">
        <label className="flex min-w-46 flex-1 items-center gap-2.5 font-semibold">
          Tema
          <select
            value={dicoba ?? kini}
            disabled={proses}
            onChange={(e) =>
              mulai(() =>
                router.replace(
                  e.target.value === kini
                    ? `/pratinjau/${id}`
                    : `/pratinjau/${id}?tema=${encodeURIComponent(e.target.value)}`,
                ),
              )
            }
            className={`h-11 min-w-0 flex-1 rounded border-[1.5px] border-tepi bg-white px-3 font-normal ${FOKUS}`}
          >
            {daftar.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nama}, {t.tarif.kelas.nama}
                {t.id === kini ? " (dipakai)" : ""}
              </option>
            ))}
          </select>
        </label>
        {dicoba && terkunci && selisih <= 0 && (
          <p className="w-full text-sm">
            Undanganmu sudah tayang. Untuk memakai {nama}, hubungi admin.
          </p>
        )}
        {dicoba && !(terkunci && selisih <= 0) && (
          <TombolAksi
            key={dicoba}
            aksi={selisih > 0 ? naikKelas : pakaiTema}
            data={{ id, tema: dicoba }}
            gaya="utama"
          >
            {selisih > 0
              ? `Naik paket, bayar ${rupiah(selisih)}`
              : "Pakai tema ini"}
          </TombolAksi>
        )}
        {pilih && !pesanan.lunas_pada && !pesanan.khusus && (
          <p className="w-full text-sm">
            Paket {pilih.tarif.kelas.nama}, <HargaCoret {...pilih.tarif} />
          </p>
        )}
        {catatan && <p className="w-full text-sm text-kuning-tua">{catatan}</p>}
      </div>
    </div>
  );
}
