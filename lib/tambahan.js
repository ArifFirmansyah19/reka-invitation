// Fitur yang dibeli terpisah dari paket undangan. Kuncinya sama dengan kolom
// "untuk" di tabel pembayaran dan nama tabelnya di database.
export const TAMBAHAN = {
  booth: { nama: "RekaBooth", isi: "foto tamu" },
  template: { nama: "Tambah template", isi: "" },
  naik: { nama: "Naik paket", isi: "" },
  suara: { nama: "RekaVoice", isi: "pesan suara", folder: "Pesan suara" },
  galeri: {
    nama: "GaleryManten",
    isi: "foto dari tamu",
    folder: "Foto dari tamu",
  },
};

// Halaman yang dibuka setelah sebuah tambahan masuk ke undangan. Undangan yang
// belum dibayar kembali ke halamannya, supaya bisa memilih yang lain dulu.
export function sesudahPasang({ d, untuk, asal, tersambung }) {
  const dasar = `/user/undangan/${d.id}`;
  if (d.induk_lunas && !d.termasuk)
    return `${dasar}/${untuk}${tersambung ? "/bayar" : ""}`;
  return asal === "checkout"
    ? `${dasar}/bayar?langkah=pesanan`
    : `${dasar}?tambah=${untuk}#tambahan`;
}
