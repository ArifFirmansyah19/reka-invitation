const KELOPAK = [
  { left: "8%", width: 14, animationDuration: "9s", animationDelay: "0s" },
  { left: "22%", width: 10, animationDuration: "12s", animationDelay: "-4s" },
  { left: "40%", width: 16, animationDuration: "10s", animationDelay: "-7s" },
  { left: "55%", width: 11, animationDuration: "13s", animationDelay: "-2s" },
  { left: "70%", width: 15, animationDuration: "11s", animationDelay: "-9s" },
  { left: "86%", width: 10, animationDuration: "9.5s", animationDelay: "-5s" },
];

// Kelopak atau daun yang berjatuhan di dalam wadah berposisi relative
export default function Kelopak({ warna }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
    >
      {KELOPAK.map((gaya) => (
        <svg
          key={gaya.left}
          viewBox="0 0 20 28"
          className="absolute -top-8 animate-jatuh"
          style={gaya}
        >
          <path d="M10 0C18 8 18 20 10 28C2 20 2 8 10 0z" fill={warna} />
        </svg>
      ))}
    </div>
  );
}
