// Tulisan Arab di atas artinya. tampil: "keduanya", "arab", atau "teks".
// Salah satunya boleh kosong.
export const adaKutipan = (k) => Boolean(k?.teks || k?.arab);
export const pakaiArti = (k) =>
  Boolean(k.teks) && (!k.arab || k.tampil !== "arab");

export const pakaiArab = (k) =>
  Boolean(k.arab) && !(k.tampil === "teks" && k.teks);

export default function AyatArab({ k, warna, className = "" }) {
  if (!pakaiArab(k)) return null;
  return (
    <p
      lang="ar"
      dir="rtl"
      className={`mx-auto max-w-[21em] font-[family-name:var(--font-arab)] font-normal tracking-normal text-balance ${k.arab.length > 90 ? "text-[25px] leading-[2.05]" : "text-[31px] leading-[1.95]"} ${pakaiArti(k) ? "mb-5" : ""} ${className}`}
      style={{ color: warna }}
    >
      {k.arab}
    </p>
  );
}
