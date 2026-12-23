"use client";

import { Eye, Pencil, Power, Trash2 } from "lucide-react";
import Link from "next/link";
import { TombolAksi } from "./Formulir";
import { gayaTombol } from "./gaya";

const UKURAN = { "aria-hidden": true, size: 20 };

// Tombol gambar untuk satu butir: pensil ubah, mata lihat, power aktif atau
// nonaktif, tempat sampah hapus. lihat boleh kosong.
export default function TombolIkon({
  nama,
  id,
  aktif,
  aksi,
  onUbah,
  lihat,
  labelLihat = "Lihat",
  labelUbah = "Ubah",
  yakinHapus,
  className = "",
}) {
  return (
    <div
      role="group"
      aria-label={`Pilihan untuk ${nama}`}
      className={`flex items-center ${className}`}
    >
      <button
        type="button"
        onClick={onUbah}
        aria-label={`${labelUbah} ${nama}`}
        title={labelUbah}
        className={gayaTombol("ikon")}
      >
        <Pencil {...UKURAN} />
      </button>
      {lihat && (
        <Link
          href={lihat}
          target={lihat.startsWith("/admin") ? undefined : "_blank"}
          rel="noreferrer"
          aria-label={`${labelLihat} ${nama}`}
          title={labelLihat}
          className={gayaTombol("ikon")}
        >
          <Eye {...UKURAN} />
        </Link>
      )}
      <TombolAksi
        aksi={aksi}
        data={{ id, tindakan: aktif ? "nonaktifkan" : "aktifkan" }}
        gaya="ikon"
        label={`${aktif ? "Nonaktifkan" : "Aktifkan"} ${nama}`}
      >
        <Power
          {...UKURAN}
          strokeWidth={2.4}
          className={aktif ? "text-[#1F7A43]" : "text-tepi"}
        />
      </TombolAksi>
      <TombolAksi
        aksi={aksi}
        data={{ id, tindakan: "hapus" }}
        gaya="ikon"
        label={`Hapus ${nama}`}
        yakin={yakinHapus}
      >
        <Trash2 {...UKURAN} className="text-ceri" />
      </TombolAksi>
    </div>
  );
}
