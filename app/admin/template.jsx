// Dibuat ulang tiap pindah halaman, jadi isinya masuk dari kanan di HP. Memakai
// left, bukan transform, supaya tombol di bar atas tidak ikut bergeser.
export default function PindahHalaman({ children }) {
  return (
    <div className="relative max-lg:motion-safe:animate-tampil">{children}</div>
  );
}
