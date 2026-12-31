// Ukuran cetak poster kode QR, dalam cm. Bentuknya selalu sama seperti kertas
// A4, jadi cukup lebarnya yang diatur. "c25" berarti lebar 25 cm.
export const UKURAN_QR = {
  A6: { nama: "Meja makan", ket: "Satu di tiap meja", lebar: 10.5 },
  A5: { nama: "Meja tamu", ket: "Di sebelah buku tamu", lebar: 14.8 },
  A4: { nama: "Pintu masuk", ket: "Dinding atau standing", lebar: 21 },
};
export const LEBAR_MIN = 5;
export const LEBAR_MAKS = 42;

export const lebarQr = (id) =>
  UKURAN_QR[id]?.lebar ?? (Number(String(id).slice(1)) || UKURAN_QR.A5.lebar);

const bulat = (n) => Math.round(n * 10) / 10;
export const tinggiQr = (lebar) => bulat(lebar * Math.SQRT2);

const cm = (n) => String(bulat(n)).replace(".", ",");
export const tulisUkuran = (id) => {
  const lebar = lebarQr(id);
  return `${cm(lebar)} x ${cm(tinggiQr(lebar))} cm`;
};
// Kode QR mengisi sekitar 60% lebar posternya. Jarak scan yang nyaman kira-kira
// sepuluh kali lebar kodenya.
export const jarakScan = (id) => {
  const jarak = lebarQr(id) * 6;
  return jarak < 100
    ? `${Math.round(jarak / 10) * 10} cm`
    : `${cm(Math.round(jarak / 50) / 2)} meter`;
};
