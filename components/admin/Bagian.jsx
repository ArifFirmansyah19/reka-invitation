// Potongan tampilan yang dipakai di semua halaman admin
const KUNING = "bg-kuning-muda text-kuning-tua";
const MERAH = "bg-ceri-muda text-ceri";
const HIJAU = "bg-hijau-muda text-hijau-gelap";
const ABU = "bg-kabut text-redup";

export const STATUS = {
  // Pesanan
  menunggu_bayar: { nama: "Menunggu bayar", kelas: KUNING },
  dikerjakan: { nama: "Dikerjakan", kelas: MERAH },
  revisi: { nama: "Minta revisi", kelas: MERAH },
  selesai: { nama: "Selesai", kelas: HIJAU },
  batal: { nama: "Batal", kelas: ABU },
  // Undangan
  draf: { nama: "Draf", kelas: ABU },
  menunggu: { nama: "Menunggu persetujuan", kelas: KUNING },
  aktif: { nama: "Aktif", kelas: HIJAU },
  habis: { nama: "Masa habis", kelas: ABU },
  nonaktif: { nama: "Nonaktif", kelas: ABU },
  // Pembayaran, tema, lagu, dan paket
  lunas: { nama: "Lunas", kelas: HIJAU },
  belum: { nama: "Belum lunas", kelas: KUNING },
  dicek: { nama: "Bukti dicek", kelas: KUNING },
  diterima: { nama: "Diterima", kelas: HIJAU },
  ditolak: { nama: "Ditolak", kelas: MERAH },
  terkirim: { nama: "Sudah dikirim", kelas: HIJAU },
  belum_kirim: { nama: "Belum dikirim", kelas: KUNING },
  // Izin menampilkan foto di Instagram Reka
  izin: { nama: "Boleh dipakai", kelas: HIJAU },
  tanya: { nama: "Belum menjawab", kelas: KUNING },
  tolak: { nama: "Tidak boleh", kelas: MERAH },
  ig_boleh: { nama: "Boleh di Instagram", kelas: HIJAU },
  ig_tidak: { nama: "Belum izin Instagram", kelas: ABU },
  // GaleryManten
  terima: { nama: "Menerima foto", kelas: HIJAU },
  tutup: { nama: "Belum menerima", kelas: ABU },
  // Testimoni
  tampil: { nama: "Tampil", kelas: HIJAU },
  sembunyi: { nama: "Disembunyikan", kelas: ABU },
  baru: { nama: "Perlu dicek", kelas: KUNING },
  contoh: { nama: "Contoh", kelas: ABU },
};

export const CARA = { sendiri: "Edit sendiri", admin: "Dibuatkan admin" };

export function Status({ id }) {
  const s = STATUS[id];
  return (
    <span
      className={`inline-block rounded px-2 py-1 text-sm font-semibold whitespace-nowrap ${s.kelas}`}
    >
      {s.nama}
    </span>
  );
}

// Di HP judulnya sudah ada di bar atas, dan tombol aksinya ikut di bar itu.
// aksiHp={false} kalau tombol yang sama sudah ada di menu bawah.
export function Kepala({ judul, children, aksi, aksiHp = true }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 max-lg:mb-4 md:mb-8">
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance max-lg:sr-only md:text-4xl">
          {judul}
        </h1>
        {children && (
          <p className="mt-2 max-w-[62ch] text-pretty text-redup max-lg:mt-0 max-lg:text-[15px]">
            {children}
          </p>
        )}
      </div>
      {aksi && (
        <div
          className={
            aksiHp
              ? "max-lg:fixed max-lg:top-[calc(0.625rem+env(safe-area-inset-top))] max-lg:right-4 max-lg:z-30"
              : "max-lg:hidden"
          }
        >
          {aksi}
        </div>
      )}
    </div>
  );
}

export function Kosong({ children }) {
  return (
    <p className="border-y border-garis px-5 py-10 text-center text-redup max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white">
      {children}
    </p>
  );
}

export function Baris({ nama, children }) {
  return (
    <div className="grid gap-1 border-b border-garis py-3.5 sm:grid-cols-[190px_1fr]">
      <dt className="text-redup">{nama}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

export const waktuAcara = (sisa) =>
  sisa < 0
    ? `${-sisa} hari lalu`
    : sisa === 0
      ? "Hari ini"
      : sisa === 1
        ? "Besok"
        : `${sisa} hari lagi`;

export const nomorInvoice = (p) => `INV-${p.masuk.slice(0, 4)}-${p.nomor}`;

export function Angka({ nama, children }) {
  return (
    <div className="flex flex-col-reverse justify-end border-t border-garis pt-3">
      <dt className="text-sm text-redup md:text-base">{nama}</dt>
      <dd className="text-3xl font-bold tracking-[-0.03em]">{children}</dd>
    </div>
  );
}
