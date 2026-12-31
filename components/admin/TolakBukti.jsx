"use client";

import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { FormAksi, Jendela, Kolom } from "./Formulir";
import { prosesBukti } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";

// Yang paling sering terjadi. Setelah dipilih masih bisa diubah.
const ALASAN = [
  "Uangnya belum masuk ke rekening kami.",
  "Jumlah yang masuk kurang. Transfer sisanya, lalu kirim buktinya lagi.",
  "Fotonya buram atau terpotong.",
  "Ini bukan bukti untuk pesanan ini.",
];

export default function TolakBukti({ b, pasangan, onTutup }) {
  const [alasan, setAlasan] = useState("");
  return (
    <Jendela judul="Yakin ingin ditolak?" onTutup={onTutup}>
      <p className="text-redup">
        Bukti <strong className="text-tinta">{rupiah(b.jumlah)}</strong> dari{" "}
        <strong className="text-tinta">{pasangan}</strong>. Pelanggan langsung
        dikabari, lalu bisa mengirim bukti lagi, bayar ulang, atau membatalkan.
      </p>
      <FormAksi
        aksi={prosesBukti}
        tombol="Ya, tolak"
        proses="Menolak"
        terkunci={!alasan.trim()}
        onBerhasil={onTutup}
        className="mt-5"
      >
        <input type="hidden" name="id" value={b.id} />
        <input type="hidden" name="tindakan" value="tolak" />
        <Kolom label="Alasan ditolak" ket="Dibaca pelanggan.">
          <textarea
            name="alasan"
            rows={3}
            required
            maxLength={300}
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            placeholder="Tulis alasannya, atau pilih di bawah"
            className={KOLOM}
          />
        </Kolom>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALASAN.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={alasan === a}
              onClick={() => setAlasan(a)}
              className={`min-h-11 cursor-pointer rounded-full border-[1.5px] px-4 py-1.5 text-left text-sm font-semibold ${FOKUS} ${alasan === a ? "border-ceri bg-ceri-muda" : "border-garis hover:border-tepi"}`}
            >
              {a.split(".")[0]}
            </button>
          ))}
        </div>
      </FormAksi>
      <button
        type="button"
        onClick={onTutup}
        className={`mt-2.5 max-lg:w-full ${gayaTombol("garis")}`}
      >
        Tidak jadi
      </button>
    </Jendela>
  );
}
