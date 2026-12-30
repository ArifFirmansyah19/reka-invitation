"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Sampul from "@/components/landing/Sampul";
import { gayaTombol } from "@/components/admin/gaya";
import { adaIsinya, ambilDraf, saring } from "@/lib/draf";
import { uraiTanggal } from "@/lib/tanggal";

// Draf dari halaman coba, tersimpan di perangkat ini. Yang sudah dipesan tidak
// ditampilkan lagi, karena sudah ada di daftar pesanan.
export default function DrafLokal({ tema }) {
  const [d, setD] = useState(null);
  useEffect(() => {
    let batal = false;
    ambilDraf().then((baru) => {
      if (batal || !baru || baru.dipesan) return;
      const isi = saring(baru.baris);
      if (adaIsinya(isi)) setD({ ...isi, idTema: baru.idTema });
    });
    return () => {
      batal = true;
    };
  }, []);
  if (!d) return null;
  const t = tema.find((x) => x.id === d.idTema) ?? tema[0];
  return (
    <section className="mb-4 flex items-center gap-4 rounded-2xl bg-kuning-muda p-3 lg:mb-6 lg:p-4">
      <span
        aria-hidden="true"
        className="block w-20 shrink-0 overflow-hidden rounded-xl lg:w-24"
      >
        <Sampul
          tema={t}
          wanita={d.wanita || "Kamu"}
          pria={d.pria || "Dia"}
          tanggal={d.tanggal || undefined}
        />
      </span>
      <div className="min-w-0">
        <h2 className="text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
          {d.wanita && d.pria ? `${d.wanita} & ${d.pria}` : "Drafmu"}
        </h2>
        <p className="mt-0.5 text-kuning-tua">
          Draf di perangkat ini, tema {t.nama}
          {d.tanggal && `, ${uraiTanggal(d.tanggal).pendek}`}
        </p>
        <Link
          href={`/user/buat?tema=${t.id}`}
          className={`mt-2.5 ${gayaTombol("utama")}`}
        >
          Pesan draf ini
        </Link>
      </div>
    </section>
  );
}
