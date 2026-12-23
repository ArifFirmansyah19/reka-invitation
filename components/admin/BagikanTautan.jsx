"use client";

import { useState } from "react";
import { Kolom } from "./Formulir";
import { KOLOM, gayaTombol } from "./gaya";

// Link undangan dengan nama tamu, siap ditempel ke WhatsApp
export default function BagikanTautan({ alamat }) {
  const [tamu, setTamu] = useState("");
  const [kabar, setKabar] = useState("");
  const tautan = tamu.trim()
    ? `${alamat}?${new URLSearchParams({ untuk: tamu.trim() })}`
    : alamat;
  return (
    <div>
      <Kolom label="Nama tamu" ket="Boleh dikosongkan untuk link umum.">
        <input
          maxLength={60}
          value={tamu}
          onChange={(e) => {
            setTamu(e.target.value);
            setKabar("");
          }}
          placeholder="Om Hendra"
          className={KOLOM}
        />
      </Kolom>
      <p className="my-3 rounded bg-kabut px-3 py-2.5 text-sm break-all max-lg:rounded-xl max-lg:bg-white">
        {tautan}
      </p>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(tautan);
            setKabar("Link disalin.");
          } catch {
            setKabar("Belum tersalin. Blok link di atas lalu salin manual.");
          }
        }}
        className={gayaTombol("garis")}
      >
        Salin link
      </button>
      <p role="status" className="mt-2 font-semibold empty:hidden">
        {kabar}
      </p>
    </div>
  );
}
