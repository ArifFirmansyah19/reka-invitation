import StripBooth from "@/components/landing/StripBooth";
import { CONTOH } from "@/lib/contoh";

const PASANGAN = {
  wanita: CONTOH.wanita.panggilan,
  pria: CONTOH.pria.panggilan,
  tanggal: CONTOH.tanggal,
};

// hidup: foto contohnya berganti pelan. pas: hanya stripnya, tanpa kartu berwarna di sekelilingnya.
// Strip aslinya selebar 310px, jadi dikecilkan supaya hurufnya tetap sebanding
export default function MiniStrip({
  bingkai,
  pasangan = PASANGAN,
  jepretan = 0,
  pas = false,
  hidup = false,
}) {
  return (
    <span
      aria-hidden="true"
      className={`block overflow-hidden ${pas ? "" : "rounded-xl p-[10%] lg:rounded"}`}
      style={{ background: bingkai.latar }}
    >
      {/* Kartunya sama tinggi walaupun panjang stripnya berbeda */}
      <span className={`flex items-center ${pas ? "" : "aspect-[310/880]"}`}>
        <span
          className="@container block w-full overflow-hidden"
          style={{ aspectRatio: `310 / ${bingkai.tetap?.tinggi ?? 785}` }}
        >
          <span
            className="block w-[310px] origin-top-left"
            style={{ transform: "scale(tan(atan2(100cqw, 310px)))" }}
          >
            <StripBooth
              bingkai={bingkai}
              pasangan={pasangan}
              jepretan={jepretan}
              kecil={!hidup}
              hidup={hidup}
            />
          </span>
        </span>
      </span>
    </span>
  );
}
