import Stiker from "@/components/landing/Stiker";
import { buatStrip, muatGambar } from "@/lib/strip";
import { uraiTanggal } from "@/lib/tanggal";

// Bahan untuk menggambar strip: stiker dan nama font yang dipakai template.
// Tidak terlihat, tapi harus ada di halaman saat susunStrip dipanggil.
export default function BahanStrip({ ref, desain }) {
  return (
    <div ref={ref} aria-hidden="true" className="fixed -left-[999px]">
      <Stiker jenis={desain.desain} className="size-16" />
      <span data-judul style={{ fontFamily: desain.font }}>
        a
      </span>
      <span data-isi>a</span>
      {desain.tetap?.teks.map((t, i) => (
        <span
          key={i}
          data-teks
          style={{ fontFamily: `var(--font-${t.huruf}), serif` }}
        >
          a
        </span>
      ))}
    </div>
  );
}

// Menyusun foto ke template menjadi satu JPG. bahan: elemen BahanStrip.
export async function susunStrip({ bahan, desain, foto, judul, tanggal }) {
  const svg = bahan.querySelector("svg");
  const huruf = (el) => getComputedStyle(el).fontFamily;
  return buatStrip({
    bingkai: desain,
    foto: desain.tetap ? foto : [0, 1, 2].map((i) => foto[i % foto.length]),
    judul: judul || "RekaBooth",
    tanggal: tanggal && uraiTanggal(tanggal).pendek,
    huruf: {
      nama: huruf(bahan.querySelector("[data-judul]")),
      isi: huruf(bahan.querySelector("[data-isi]")),
    },
    stiker: svg
      ? await muatGambar(
          `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`,
        )
      : null,
    hurufTeks: [...bahan.querySelectorAll("[data-teks]")].map(huruf),
  });
}
