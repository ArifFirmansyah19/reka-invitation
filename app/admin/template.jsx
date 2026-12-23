// Dibuat ulang tiap pindah halaman, jadi isinya masuk dari kanan di HP
export default function PindahHalaman({ children }) {
  return <div className="max-lg:motion-safe:animate-tampil">{children}</div>;
}
