// Foto profil, atau huruf depan namanya kalau belum ada foto
export default function FotoProfil({ pengguna, className = "" }) {
  const nama = pengguna.nama || pengguna.email;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-ceri bg-cover bg-center font-bold text-white uppercase ${className}`}
      style={pengguna.foto && { backgroundImage: `url("${pengguna.foto}")` }}
    >
      {!pengguna.foto && nama[0]}
    </span>
  );
}
