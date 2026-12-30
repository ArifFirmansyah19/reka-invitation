import { tanggalPendek, tulisCakupan, tulisPotongan } from "@/lib/harga";
import { FOKUS_TERANG } from "@/components/landing/gaya";

// Pita di paling atas website selama ada promo. Tidak tampil kalau tidak ada.
export default function PitaPromo({ promo, paket, tema, en = false }) {
  if (!promo.length) return null;
  return (
    <ul className="bg-ceri px-5 py-1.5 text-center text-white">
      {promo.slice(0, 2).map((p) => (
        <li key={p.id}>
          <a
            href="/tema"
            className={`inline-block py-1.5 leading-snug transition-opacity hover:opacity-80 ${FOKUS_TERANG}`}
          >
            <strong>Promo {p.nama}</strong>
            {en ? (
              <>, until {tanggalPendek(p.selesai)}</>
            ) : (
              <>
                , {tulisPotongan(p)} untuk {tulisCakupan(p, paket, tema)} sampai{" "}
                {tanggalPendek(p.selesai)}
              </>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
