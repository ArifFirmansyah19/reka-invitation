// Tokoh untuk tema tanpa foto. Wanita dan pria dipilih terpisah, nomornya sama
// dengan nama berkas di public/tema/sepayung.
export const TOKOH = {
  wanita: ["Hijab", "Rambut panjang", "Kebaya sanggul", "Rambut pendek"],
  pria: ["Batik", "Baju koko", "Kemeja kacamata", "Jaket berewok"],
};
export const TOKOH_AWAL = { wanita: 1, pria: 2 };

// Tema yang tokohnya bisa dipilih
export const BISA_PILIH_TOKOH = new Set(["sepayung"]);

export function rapikanTokoh(m) {
  const nomor = (siapa) => {
    const n = Number(m?.[siapa]);
    return Number.isInteger(n) && n >= 1 && n <= TOKOH[siapa].length
      ? n
      : TOKOH_AWAL[siapa];
  };
  return { wanita: nomor("wanita"), pria: nomor("pria") };
}

// Di alamat halaman ditulis dua angka, misalnya ?tokoh=23
export const tokohDariAlamat = (nilai) =>
  rapikanTokoh({ wanita: nilai?.[0], pria: nilai?.[1] });
export const tokohKeAlamat = ({ wanita, pria }) => `${wanita}${pria}`;
