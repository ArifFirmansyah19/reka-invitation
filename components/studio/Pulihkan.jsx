"use client";

import { RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { mengedit } from "@/components/admin/menu";
import { ambilKerja, hapusKerja, sedangDikerjakan } from "@/lib/kerja";

// onTutup: tanda silang atau tombol kembali, tidak pernah menghapus apa pun
export function TanyaPulihkan({ baru, onYa, onTidak, onTutup }) {
  return (
    <Jendela judul="Pekerjaanmu belum tersimpan" onTutup={onTutup}>
      <p className="text-lg font-semibold">Pulihkan sekarang?</p>
      <p className="mt-1 text-pretty text-redup">
        {baru
          ? "Kalau tidak, isiannya dimulai dari awal lagi."
          : "Kalau tidak, yang dipakai draf terakhir yang kamu simpan."}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={onYa} className={gayaTombol("utama")}>
          <RotateCcw aria-hidden="true" size={19} />
          Ya
        </button>
        <button type="button" onClick={onTidak} className={gayaTombol("garis")}>
          Tidak
        </button>
      </div>
    </Jendela>
  );
}

// Ditanyakan saat aplikasinya dibuka lagi di halaman mana pun. Di Studio
// sendiri yang bertanya adalah Studio-nya.
export default function Pulihkan({ jalur, admin }) {
  const router = useRouter();
  const [kerja, setKerja] = useState(null);
  const lewati = mengedit(jalur);
  useEffect(() => {
    if (lewati) return;
    let batal = false;
    (async () => {
      const d = await ambilKerja();
      if (!d || d.admin !== admin || (await sedangDikerjakan())) return;
      if (!batal) setKerja(d);
    })();
    return () => {
      batal = true;
      setKerja(null);
    };
  }, [lewati, admin]);
  if (!kerja || lewati) return null;
  const dasar = admin ? "/admin" : "/user";
  return (
    <TanyaPulihkan
      baru={!kerja.id}
      onYa={() => {
        setKerja(null);
        router.push(
          `${dasar}/${kerja.id ? `undangan/${kerja.id}/edit` : "buat"}?pulih=1`,
        );
      }}
      onTutup={() => setKerja(null)}
      onTidak={() => {
        setKerja(null);
        hapusKerja();
      }}
    />
  );
}
