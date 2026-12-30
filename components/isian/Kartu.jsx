import { FOKUS } from "@/components/landing/gaya";

export const KOTAK =
  "rounded-xl border border-garis p-4 max-lg:bg-kabut/45 lg:p-5";

// Tombol geser hidup dan mati
export const Saklar = ({ nyala, label, onGanti }) => (
  <button
    type="button"
    role="switch"
    aria-checked={nyala}
    aria-label={label}
    onClick={() => onGanti(!nyala)}
    className={`relative h-8 w-14 shrink-0 cursor-pointer rounded-full transition-colors ${nyala ? "bg-hijau" : "bg-tepi/60"} ${FOKUS}`}
  >
    <span
      aria-hidden="true"
      className={`absolute top-1 left-1 size-6 rounded-full bg-white shadow-[0_1px_3px_rgb(31_27_29/0.4)] transition-transform ${nyala ? "translate-x-6" : ""}`}
    />
  </button>
);

// Satu bagian undangan, satu kartu, supaya jelas sedang mengisi yang mana.
// pakai diisi kalau bagiannya boleh dimatikan.
export default function Kartu({
  id,
  sorot,
  judul,
  ket,
  Ikon,
  pakai,
  onPakai,
  children,
}) {
  const terbuka = pakai !== false;
  return (
    <section
      id={id}
      data-sorot={sorot}
      aria-label={judul}
      className={`scroll-mt-40 rounded-2xl bg-white p-4 lg:border lg:border-garis lg:p-6 ${terbuka ? "lg:shadow-[0_10px_30px_-24px_rgb(31_27_29/0.5)]" : ""}`}
    >
      <div className="flex items-center gap-3.5">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl ${terbuka ? "bg-ceri-muda text-ceri" : "bg-kabut text-redup"}`}
        >
          <Ikon aria-hidden="true" size={21} />
        </span>
        <div className="mr-auto min-w-0">
          <h2 className="text-lg leading-tight font-bold tracking-[-0.02em] lg:text-xl">
            {judul}
          </h2>
          {ket && <p className="mt-0.5 text-sm text-redup">{ket}</p>}
        </div>
        {onPakai && (
          <Saklar nyala={terbuka} label={`Pakai ${judul}`} onGanti={onPakai} />
        )}
      </div>
      {terbuka && <div className="mt-5">{children}</div>}
    </section>
  );
}
