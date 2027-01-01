"use client";

import { useEffect, useState } from "react";

// Galeri tanpa foto terpotong. Bentuk kotaknya mengikuti fotonya, bukan
// sebaliknya: foto dalam satu baris dibuat sama tinggi, lebarnya berbeda.
const BIASA = 3 / 4;
const alamat = (gambar) => /^url\("(.+?)"\).*\/ cover$/.exec(gambar)?.[1];

// Lebar dibagi tinggi tiap foto. Selama belum termuat dianggap 3 banding 4.
export function useRasio(foto) {
  const [rasio, setRasio] = useState({});
  const kunci = foto.join("|");
  useEffect(() => {
    let batal = false;
    for (const url of new Set(foto.map(alamat).filter(Boolean))) {
      const gambar = new Image();
      gambar.onload = () => {
        const r = gambar.naturalWidth / gambar.naturalHeight;
        if (!batal && r) setRasio((lama) => ({ ...lama, [url]: r }));
      };
      gambar.src = url;
    }
    return () => {
      batal = true;
    };
    // Daftarnya dibandingkan dari isinya
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);
  // Foto yang sangat panjang atau sangat lebar tetap dibatasi
  return foto.map((f) =>
    Math.min(3, Math.max(0.42, rasio[alamat(f)] ?? BIASA)),
  );
}

// Baris diisi sampai jumlah rasionya cukup, bergantian lega dan rapat
const TARGET = [1.3, 1.9, 1.3];
const PENUH = 2.7;
function bagiBaris(rasio) {
  const baris = [];
  let kini = { isi: [], jumlah: 0 };
  const tutup = () => {
    if (kini.isi.length) baris.push(kini);
    kini = { isi: [], jumlah: 0 };
  };
  rasio.forEach((r, i) => {
    if (kini.jumlah + r > PENUH && kini.jumlah >= 0.9) tutup();
    kini.isi.push(i);
    kini.jumlah += r;
    if (kini.jumlah >= TARGET[baris.length % TARGET.length]) tutup();
  });
  // Satu foto tegak yang tersisa ikut baris sebelumnya kalau masih muat
  const akhir = baris.at(-1);
  if (kini.jumlah < 1 && akhir && akhir.jumlah + kini.jumlah <= PENUH) {
    akhir.isi.push(...kini.isi);
    akhir.jumlah += kini.jumlah;
    kini = { isi: [], jumlah: 0 };
  }
  tutup();
  return baris;
}

// gambarkan(gambar, nomor, bentuk, urutan): bentuk dipasang sebagai style
export default function SusunUtuh({ foto, jarak = 8, className, gambarkan }) {
  const rasio = useRasio(foto);
  return (
    <div className={`flex flex-col ${className ?? ""}`} style={{ gap: jarak }}>
      {bagiBaris(rasio).map(({ isi, jumlah }) => (
        <div
          key={isi[0]}
          className="mx-auto flex"
          // Baris yang isinya sedikit tidak dibesarkan sampai penuh layar
          style={{ gap: jarak, width: `${Math.min(1, jumlah / 1.05) * 100}%` }}
        >
          {isi.map((n, urutan) =>
            gambarkan(
              foto[n],
              n,
              {
                flex: `${rasio[n]} 1 0%`,
                minWidth: 0,
                aspectRatio: rasio[n],
              },
              urutan,
            ),
          )}
        </div>
      ))}
    </div>
  );
}

// Untuk galeri yang digeser ke samping, lebar layarnya 100
export const lebarGeser = (rasio) => ({
  width: `${Math.min(88, 104 * rasio)}%`,
  aspectRatio: rasio,
});

// Bingkai yang bentuknya tetap: fotonya utuh di tengah, sisanya diisi foto yang
// sama dalam keadaan buram. Dipasang di dalam kotak relative.
export function IsiUtuh({ gambar }) {
  const url = alamat(gambar);
  if (!url)
    return (
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: gambar }}
      />
    );
  return (
    <span aria-hidden="true" className="absolute inset-0 overflow-clip">
      <span
        className="absolute -inset-6 blur-xl brightness-60"
        style={{ background: gambar }}
      />
      <span
        className="absolute inset-0"
        style={{ background: `url("${url}") center / contain no-repeat` }}
      />
    </span>
  );
}
