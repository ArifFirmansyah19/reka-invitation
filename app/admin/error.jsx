"use client";

import { gayaTombol } from "@/components/admin/gaya";

export default function GalatAdmin({ reset }) {
  return (
    <div role="alert">
      <h1 className="text-2xl font-bold tracking-[-0.03em]">
        Data belum bisa dibuka
      </h1>
      <p className="mt-2 mb-5 text-redup">
        Cek internet, lalu coba lagi. Kalau tetap begini, keluar dan masuk lagi.
      </p>
      <button type="button" onClick={reset} className={gayaTombol("utama")}>
        Coba lagi
      </button>
    </div>
  );
}
