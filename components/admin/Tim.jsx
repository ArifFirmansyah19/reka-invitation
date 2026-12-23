import { Kepala } from "./Bagian";

const IZIN = [
  ["Mengerjakan pesanan dan mencatat pembayaran", "Ya", "Ya"],
  ["Membuat, menyetujui, dan mematikan undangan", "Ya", "Ya"],
  ["Mengatur tema dan musik", "Ya", "Ya"],
  ["Melihat halaman keuangan", "Ya", "Tidak"],
  ["Mengubah paket, harga, dan pengaturan", "Ya", "Tidak"],
  ["Menghapus pesanan yang belum lunas", "Ya", "Tidak"],
];

export default function Tim({ pengguna }) {
  return (
    <>
      <Kepala judul="Tim admin">
        Pemilik utama hanya satu. Admin pengelola membantu mengerjakan pesanan,
        tapi tidak bisa membuka keuangan atau mengubah harga.
      </Kepala>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y border-garis py-4">
        <div className="min-w-0">
          <p className="font-bold">{pengguna.nama || "Kamu"}</p>
          <p className="truncate text-sm text-redup">{pengguna.email}</p>
        </div>
        <p className="font-semibold">Pemilik utama</p>
      </div>
      <p className="mb-10 rounded bg-kabut px-4 py-3 max-lg:rounded-2xl max-lg:bg-white">
        Menambah admin dari halaman ini belum tersedia.
      </p>
      <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
        Siapa boleh apa
      </h2>
      <table className="w-full border-t border-garis text-left">
        <thead>
          <tr className="border-b border-garis text-sm text-redup">
            <th scope="col" className="py-3 pr-3 font-semibold">
              Pekerjaan
            </th>
            <th scope="col" className="w-24 py-3 pr-3 font-semibold md:w-44">
              Pemilik
            </th>
            <th scope="col" className="w-24 py-3 font-semibold md:w-44">
              Pengelola
            </th>
          </tr>
        </thead>
        <tbody>
          {IZIN.map(([kerja, a, b]) => (
            <tr key={kerja} className="border-b border-garis">
              <th scope="row" className="py-3 pr-3 font-semibold">
                {kerja}
              </th>
              <td className="py-3 pr-3">{a}</td>
              <td className={`py-3 ${b === "Tidak" ? "text-redup" : ""}`}>
                {b}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
