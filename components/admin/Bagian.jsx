// Potongan tampilan yang dipakai di semua halaman admin
const KUNING = "bg-[#FFF1CC] text-[#6B4700]";
const MERAH = "bg-ceri-muda text-ceri";
const HIJAU = "bg-[#E1EEE5] text-[#17301F]";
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

export function Kepala({ judul, children, aksi }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-8">
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance md:text-4xl">
          {judul}
        </h1>
        {children && (
          <p className="mt-2 max-w-[62ch] text-pretty text-redup">{children}</p>
        )}
      </div>
      {aksi}
    </div>
  );
}

export function Kosong({ children }) {
  return (
    <p className="border-y border-garis py-10 text-center text-redup">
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
