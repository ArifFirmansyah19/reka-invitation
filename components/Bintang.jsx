import { Star } from "lucide-react";

// Lima bintang, yang menyala sebanyak n
export default function Bintang({ n, size = 20, className = "" }) {
  return (
    <span
      role="img"
      aria-label={`${n} dari 5 bintang`}
      className={`inline-flex gap-0.5 ${className}`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden="true"
          size={size}
          strokeWidth={1.8}
          className={
            i <= n ? "fill-kuning text-kuning" : "fill-garis text-garis"
          }
        />
      ))}
    </span>
  );
}
