"use client";

import AjakanPasang, { TombolKembali } from "@/components/booth/AjakanPasang";
import TitipSuara from "@/components/undangan/TitipSuara";

const diam = () => {};

// Mencoba merekam dengan warna dan huruf tema undangannya sendiri. Rekamannya
// bisa didengar, tapi tidak dikirim ke mana pun. Tanpa kembali: halaman contoh.
export default function CobaSuara({ tema, data, kembali, terpasang }) {
  return (
    <main
      className="min-h-dvh leading-[1.55] text-white"
      style={{ ...tema.warna, backgroundColor: tema.gelap }}
    >
      <div
        className="h-[34dvh] w-full lg:h-[42dvh]"
        style={{ background: tema.foto }}
      />
      <div className="mx-auto max-w-120 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        {kembali && (
          <TombolKembali
            href={kembali}
            className="absolute! top-4 left-4 bg-white! text-tinta! hover:bg-tinta! hover:text-white!"
          />
        )}
        <TitipSuara
          tema={tema}
          data={data}
          tamu="Tamu undangan"
          onJeda={diam}
        />
        {kembali && (
          <div className="px-5">
            <AjakanPasang
              href={kembali}
              terpasang={terpasang}
              tombol="Tambahkan RekaVoice"
            >
              Rekaman tamu tersimpan di Google Drive kamu, lengkap dengan
              namanya.
            </AjakanPasang>
          </div>
        )}
      </div>
    </main>
  );
}
