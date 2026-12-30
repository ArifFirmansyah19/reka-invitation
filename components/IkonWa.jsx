import { IKON } from "@/lib/ikon";

// Ikon WhatsApp bergaris untuk tombol
export default function IkonWa({ className = "size-5" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={IKON.whatsapp} />
    </svg>
  );
}
