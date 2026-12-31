"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Jendela, TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { ajukanSaya } from "./aksi";

// Kesempatan terakhir sebelum isinya dikunci: undangannya ditampilkan sekali
// lagi, lengkap dengan data yang paling sering salah.
// cek: [[nama, isi]] yang harus dibaca ulang.
export default function TombolTayang({ id, tombol, cek }) {
  const [buka, setBuka] = useState(false);
  const [yakin, setYakin] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setYakin(false);
          setBuka(true);
        }}
        className={gayaTombol("utama")}
      >
        {tombol}
      </button>
      {buka && (
        <Jendela judul="Cek sekali lagi, ya" onTutup={() => setBuka(false)}>
          <div className="grid gap-5 sm:grid-cols-[250px_1fr] sm:gap-7">
            <div className="mx-auto h-[min(52dvh,470px)] w-full max-w-62 overflow-clip rounded-[26px] bg-kabut ring-6 ring-tinta">
              <iframe
                src={`/pratinjau/${id}?polos=1`}
                title="Undanganmu"
                className="h-[133.34%] w-[133.34%] origin-top-left scale-75"
              />
            </div>
            <div>
              <dl className="grid gap-3">
                {cek.map(([nama, isi]) => (
                  <div key={nama}>
                    <dt className="text-sm text-redup">{nama}</dt>
                    <dd className="font-bold wrap-anywhere">{isi}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 flex gap-3 rounded-2xl bg-kuning-muda p-4 text-kuning-tua">
                <TriangleAlert
                  aria-hidden="true"
                  size={22}
                  className="mt-0.5 shrink-0"
                />
                <span>
                  <strong>
                    Setelah tayang, undangannya tidak bisa diganti.
                  </strong>{" "}
                  Tema dan isinya dikunci. Kalau ada yang salah, hanya admin
                  yang bisa membetulkan.
                </span>
              </p>
            </div>
          </div>
          <label className="mt-5 flex min-h-13 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-garis px-4 py-2 font-semibold has-checked:border-hijau has-checked:bg-hijau-muda has-focus-visible:outline-3 has-focus-visible:outline-ceri">
            <input
              type="checkbox"
              checked={yakin}
              onChange={(e) => setYakin(e.target.checked)}
              className="size-6 shrink-0 accent-hijau"
            />
            Sudah aku cek, semuanya benar
          </label>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 [&_:is(a,button,form)]:w-full">
            {yakin ? (
              <TombolAksi
                aksi={async (lama, isi) => {
                  const hasil = await ajukanSaya(lama, isi);
                  if (hasil.pesan) setBuka(false);
                  return hasil;
                }}
                data={{ id }}
                gaya="utama"
              >
                Tayangkan sekarang
              </TombolAksi>
            ) : (
              <button type="button" disabled className={gayaTombol("utama")}>
                Tayangkan sekarang
              </button>
            )}
            <Link
              href={`/user/undangan/${id}/edit`}
              className={`sm:order-first ${gayaTombol("garis")}`}
            >
              Edit dulu
            </Link>
          </div>
        </Jendela>
      )}
    </>
  );
}
