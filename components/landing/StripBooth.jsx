import { FOTO_TAMU } from "@/lib/tema";
import { uraiTanggal } from "@/lib/tanggal";
import Stiker from "./Stiker";

const LUBANG_FILM =
  "absolute inset-y-0 w-3.5 bg-[repeating-linear-gradient(180deg,transparent_0_9px,#fff_9px_21px,transparent_21px_28px)]";

// Strip foto RekaBooth, dipakai di halaman depan dan di halaman admin
export default function StripBooth({ bingkai, pasangan, jepretan }) {
  const hurufNama = pasangan.wanita.length + pasangan.pria.length + 3;
  const alas = { background: bingkai.alasNama };
  return (
    <div
      className={`relative pt-5 pb-6.5 ${bingkai.berlubang ? "px-8" : "px-5"}`}
      style={{ background: bingkai.kertas, color: bingkai.tinta }}
    >
      {bingkai.berlubang && (
        <>
          <div aria-hidden="true" className={`${LUBANG_FILM} left-2`} />
          <div aria-hidden="true" className={`${LUBANG_FILM} right-2`} />
        </>
      )}
      <div className="flex flex-col gap-3.5">
        {[0, 1, 2].map((i) => {
          const foto = FOTO_TAMU[(i + jepretan) % FOTO_TAMU.length];
          return (
            <div key={i} className="relative">
              <div
                role="img"
                aria-label={foto.alt}
                className="aspect-4/3"
                style={{
                  background: foto.gambar,
                  borderRadius: bingkai.sudut,
                  filter: bingkai.filter,
                }}
              />
              <Stiker
                jenis={bingkai.desain}
                className={`absolute -bottom-4 size-16.5 ${
                  i % 2 ? "-left-3.5 -rotate-12" : "-right-3.5 rotate-12"
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-6.5 text-center">
        <p
          className="mx-auto w-fit px-3.5 py-1 leading-[1.2]"
          style={{
            ...alas,
            fontFamily: bingkai.font,
            fontSize: Math.min(bingkai.ukuran, 480 / hurufNama),
          }}
        >
          {pasangan.wanita} &amp; {pasangan.pria}
        </p>
        <p
          className="mx-auto mt-1 w-fit px-2.5 text-[15px] font-bold"
          style={alas}
        >
          {uraiTanggal(pasangan.tanggal).pendek}
        </p>
      </div>
    </div>
  );
}
