import { tombolSiaran } from "@/lib/siaran";

// Satu tombol untuk tiap link siaran, masing-masing di barisnya sendiri
export default function TombolSiaran({ siaran, className }) {
  return tombolSiaran(siaran).map(({ url, teks }, i) => (
    <span key={i} className="block">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {teks}
      </a>
    </span>
  ));
}
