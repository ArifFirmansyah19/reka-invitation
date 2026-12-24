// Logo Reka: huruf R dengan lubang berbentuk hati.
// Ikon tab browser ada di app/icon.svg, app/favicon.ico, dan app/apple-icon.png.
export const BENTUK =
  "M14 11h23c8.5 0 14.5 5.5 14.5 13.5 0 5.5-3 9.700-7.5 11.800L53 53H40.5l-8-15H26v15H14zM33 33.5l7.300-7.2a4.5 4.5 0 0 0-6.300-6.5l-1 1-1-1a4.5 4.5 0 0 0-6.300 6.5z";

export function Lambang({ className = "", latar = "#B80F3A", sudut = 14 }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
      <rect width="64" height="64" rx={sudut} fill={latar} />
      <path fill="#fff" fillRule="evenodd" d={BENTUK} />
    </svg>
  );
}
