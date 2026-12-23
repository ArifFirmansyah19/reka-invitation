// Kalimat pendek untuk HP, kalimat lengkap untuk layar yang lebih lebar.
// Pegangannya: di HP paling panjang dua baris.
export default function Ringkas({ hp, children }) {
  return (
    <>
      <span className="sm:hidden">{hp}</span>
      <span className="max-sm:hidden">{children}</span>
    </>
  );
}
