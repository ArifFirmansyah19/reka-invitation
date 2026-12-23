import StripBooth from "@/components/landing/StripBooth";
import { CONTOH } from "@/lib/contoh";

const PASANGAN = {
  wanita: CONTOH.wanita.panggilan,
  pria: CONTOH.pria.panggilan,
  tanggal: CONTOH.tanggal,
};

// Strip aslinya selebar 310px, jadi dikecilkan supaya hurufnya tetap sebanding
export default function MiniStrip({
  bingkai,
  pasangan = PASANGAN,
  jepretan = 0,
}) {
  return (
    <span
      aria-hidden="true"
      className="block overflow-hidden rounded-xl p-[10%] lg:rounded"
      style={{ background: bingkai.latar }}
    >
      <span className="@container block aspect-[310/785] overflow-hidden">
        <span
          className="block w-[310px] origin-top-left"
          style={{ transform: "scale(tan(atan2(100cqw, 310px)))" }}
        >
          <StripBooth
            bingkai={bingkai}
            pasangan={pasangan}
            jepretan={jepretan}
          />
        </span>
      </span>
    </span>
  );
}
