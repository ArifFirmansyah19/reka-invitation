function Ceri() {
  return (
    <>
      <path
        d="M20 44C22 26 34 16 46 10C44 24 44 32 45 42"
        fill="none"
        stroke="#2F6B3F"
        strokeWidth="3.5"
      />
      <path d="M46 10c-12-6-20-2-24 4c10 4 18 2 24-4z" fill="#4E9A5B" />
      <g fill="#E3122F" stroke="#FFFFFF" strokeWidth="3">
        <circle cx="19" cy="48" r="12" />
        <circle cx="45" cy="47" r="12" />
      </g>
      <path
        d="M13 45q2-5 6-5M39 44q2-5 6-5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        fill="none"
      />
    </>
  );
}

function Pita() {
  return (
    <g fill="#FF8FB1" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round">
      <path d="M30 34L20 60l10-5 6 6 2-26z" />
      <path d="M36 34l10 26-10-5-6 6-2-26z" />
      <path d="M32 30C18 8 4 12 5 28s14 18 27 4z" />
      <path d="M32 30C46 8 60 12 59 28S45 46 32 32z" />
      <circle cx="32" cy="31" r="7" fill="#F0628F" />
    </g>
  );
}

function Kucing() {
  return (
    <>
      <g fill="#1F1B1D" stroke="#FFFFFF" strokeWidth="3">
        <path d="M32 60c-14 0-20-8-14-17c4-6 7-10 14-10s10 4 14 10c6 9 0 17-14 17z" />
        <ellipse cx="12" cy="32" rx="7" ry="9" />
        <ellipse cx="25" cy="18" rx="7" ry="10" />
        <ellipse cx="40" cy="18" rx="7" ry="10" />
        <ellipse cx="53" cy="32" rx="7" ry="9" />
      </g>
      <path
        d="M32 54c-8 0-11-4-8-9c3-4 5-6 8-6s5 2 8 6c3 5 0 9-8 9z"
        fill="#FF9DB5"
      />
    </>
  );
}

function Bintang() {
  return (
    <path
      d="M32 4l8 18 20 2-15 13 5 20-18-11-18 11 5-20L4 24l20-2z"
      fill="#FFC93C"
      stroke="#1F1B1D"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
}

function Melati() {
  return (
    <>
      {[0, 72, 144, 216, 288].map((putar) => (
        <ellipse
          key={putar}
          cx="32"
          cy="15"
          rx="9"
          ry="13"
          transform={`rotate(${putar} 32 32)`}
          fill="#FFFFFF"
          stroke="#C9B37A"
          strokeWidth="1.5"
        />
      ))}
      <circle cx="32" cy="32" r="6" fill="#F0C25A" />
    </>
  );
}

const GAMBAR = {
  ceri: Ceri,
  pita: Pita,
  kucing: Kucing,
  film: Bintang,
  melati: Melati,
};

export default function Stiker({ jenis, className }) {
  const Gambar = GAMBAR[jenis];
  if (!Gambar) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
      <Gambar />
    </svg>
  );
}
