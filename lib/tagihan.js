import { rupiah } from "./paket";
import { TAMBAHAN } from "./tambahan";

// Tagihan checkout dari database: { undangan: 49000, booth: 20000, suara: 10000 }.
// Yang tidak dipesan tidak ada kuncinya.
export const totalTagihan = (tagihan) =>
  Object.values(tagihan ?? {}).reduce((jumlah, n) => jumlah + n, 0);

export const barisTagihan = (tagihan, paket) =>
  ["undangan", "booth", "suara", "galeri"]
    .filter((id) => tagihan?.[id] !== undefined)
    .map((id) => ({
      id,
      nama: id === "undangan" ? `Undangan ${paket}`.trim() : TAMBAHAN[id].nama,
      harga: tagihan[id],
    }));

// Tambahan yang ikut tertulis di invoice. Setelah undangannya lunas, yang belum
// dibayar tidak ikut, karena ditagih sendiri.
export const tambahanInvoice = (p) =>
  ["booth", "suara", "galeri"]
    .map((id) => ({ id, nama: TAMBAHAN[id].nama, ...p.undangan?.[id] }))
    .filter((t) => t.harga > 0 && (t.lunas_pada || !p.lunas_pada));

// Harga undangan ditambah semua tambahannya
export const totalPesanan = (p) =>
  tambahanInvoice(p).reduce((n, t) => n + t.harga, p.harga);

export const INVOICE_KE = { wa: "WhatsApp", email: "Email" };

// Isi pesan untuk mengirim invoice lewat WhatsApp atau email
export function tulisInvoice({ pasangan, nomor, baris, lunas, alamat }) {
  return [
    `Invoice Reka Invitation no. ${nomor}`,
    `Undangan ${pasangan}`,
    "",
    ...baris.map((b) => `${b.nama}: ${rupiah(b.harga)}`),
    `Total: ${rupiah(baris.reduce((n, b) => n + b.harga, 0))}`,
    `Status: ${lunas ? "Lunas" : "Menunggu pengecekan pembayaran"}`,
    "",
    `Lihat atau simpan PDF: ${alamat}`,
  ].join("\n");
}

export const suratInvoice = (email, nomor, isi) =>
  `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Invoice Reka Invitation no. ${nomor}`)}&body=${encodeURIComponent(isi)}`;
