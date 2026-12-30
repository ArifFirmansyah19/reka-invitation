// Batas foto galeri untuk satu tema. Undangan yang sudah lunas, atau temanya
// tidak diganti, memakai batas pesanannya.
export const batasFotoTema = ({ tema, paket }, idTema, u) => {
  const kelas = paket.find(
    (k) => k.id === tema.find((t) => t.id === idTema)?.tarif.kelas.id,
  );
  const tetap = u && (u.pesanan.lunas_pada || u.tema_id === idTema);
  return (tetap ? u.pesanan.batas_foto : kelas?.batas_foto) ?? 10;
};
