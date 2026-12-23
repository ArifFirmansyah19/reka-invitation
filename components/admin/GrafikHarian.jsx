import { rupiah } from "@/lib/paket";
import { uraiTanggal } from "@/lib/tanggal";

const singkat = (iso) => uraiTanggal(iso).pendek.replace(/ \d{4}$/, "");

// satuan "rupiah" untuk uang, selain itu dipakai sebagai kata di belakang angka
export default function GrafikHarian({ data, satuan }) {
  const tulis = (n) => (satuan === "rupiah" ? rupiah(n) : `${n} ${satuan}`);
  const tertinggi = Math.max(...data.map((d) => d.jumlah));
  return (
    <figure className="max-lg:rounded-2xl max-lg:bg-white max-lg:p-4">
      <ol className="flex h-36 items-end gap-1 border-b border-tepi sm:gap-2">
        {data.map((d) => (
          <li
            key={d.tanggal}
            title={`${singkat(d.tanggal)}: ${tulis(d.jumlah)}`}
            className="group flex h-full flex-1 items-end"
          >
            <span className="sr-only">
              {singkat(d.tanggal)}: {tulis(d.jumlah)}
            </span>
            <span
              aria-hidden="true"
              style={{
                height: `${(d.jumlah / Math.max(1, tertinggi)) * 100}%`,
              }}
              className="block w-full rounded-t-[3px] bg-ceri group-hover:bg-tinta"
            />
          </li>
        ))}
      </ol>
      <figcaption className="mt-2 flex justify-between gap-3 text-sm text-redup">
        <span>{singkat(data[0].tanggal)}</span>
        <span>
          {tertinggi ? `Tertinggi ${tulis(tertinggi)}` : "Belum ada data"}
        </span>
        <span>Hari ini</span>
      </figcaption>
    </figure>
  );
}
