"use client";

import { useState } from "react";
import FotoPasangan from "./FotoPasangan";
import Pilihan from "./Pilihan";
import Testimoni from "./Testimoni";

const JENIS = { pasangan: "Foto pasangan", testimoni: "Testimoni" };

export default function Konten({ daftar, instagram }) {
  const [jenis, setJenis] = useState("pasangan");
  return (
    <>
      <div className="mb-6">
        <Pilihan
          sembunyi
          label="Jenis konten"
          isi={JENIS}
          nilai={jenis}
          onPilih={setJenis}
        />
      </div>
      {jenis === "pasangan" ? (
        <FotoPasangan daftar={daftar} />
      ) : (
        <Testimoni instagram={instagram} />
      )}
    </>
  );
}
