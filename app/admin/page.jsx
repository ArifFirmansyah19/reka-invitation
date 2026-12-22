"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const INITIAL_ORDERS = [
  {
    id: "ORD-2026-091",
    customer: "Raka Pratama",
    email: "raka@gmail.com",
    phone: "0812-3456-7890",
    packageName: "Emerald Botanical + Cetak",
    slug: "raka-naya",
    amount: 249000,
    status: "Sukses",
    channel: "QRIS",
    date: "29 Nov 2026 • 19:40",
    resi: "JP8821049921",
    notes: "Cetak 50 lembar amplop ivory + link undangan aktif.",
  },
  {
    id: "ORD-2026-092",
    customer: "Naya Kusuma",
    email: "naya.k@gmail.com",
    phone: "0852-9988-1122",
    packageName: "Nusantara Jawa Klasik",
    slug: "naya-bagas",
    amount: 149000,
    status: "Sukses",
    channel: "Transfer",
    date: "29 Nov 2026 • 16:15",
    resi: "-",
    notes: "Paket digital standar, sudah tayang live.",
  },
  {
    id: "ORD-2026-093",
    customer: "Dimas Anggara",
    email: "dimas.a@yahoo.com",
    phone: "0813-7744-5566",
    packageName: "Ivory & Gold Silk",
    slug: "dimas-tari",
    amount: 199000,
    status: "Menunggu",
    channel: "WA Admin",
    date: "29 Nov 2026 • 21:05",
    resi: "-",
    notes: "Menunggu konfirmasi bukti transfer dari chat WA Admin.",
  },
  {
    id: "ORD-2026-094",
    customer: "Tari Melati",
    email: "tarimelati@gmail.com",
    phone: "0821-6655-4321",
    packageName: "Sage Whisper + Amplop",
    slug: "tari-andi",
    amount: 179000,
    status: "Gagal",
    channel: "VA Bank",
    date: "28 Nov 2026 • 14:20",
    resi: "-",
    notes: "Batas waktu pembayaran virtual account terlewati.",
  },
];

function formatRupiah(num) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

function getStatusStyle(status) {
  if (status === "Sukses") {
    return "bg-[#dcebe2] text-[#173626] border-[#254d38]/20";
  }
  if (status === "Menunggu") {
    return "bg-[#f6ebd2] text-[#73571d] border-[#c7a35c]/35";
  }
  return "bg-rose-100/80 text-rose-700 border-rose-200/80";
}

export default function AdminPage() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId],
  );

  const stats = useMemo(() => {
    const successList = orders.filter((o) => o.status === "Sukses");
    const waitingCount = orders.filter((o) => o.status === "Menunggu").length;
    const failedCount = orders.filter((o) => o.status === "Gagal").length;
    const totalRevenue = successList.reduce((sum, o) => sum + o.amount, 0);

    return {
      totalOrders: orders.length,
      successCount: successList.length,
      waitingCount,
      failedCount,
      totalRevenue,
    };
  }, [orders]);

  const handleStatusChange = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((item) =>
        item.id === orderId ? { ...item, status: nextStatus } : item,
      ),
    );
  };

  const successPercent = Math.round(
    (stats.successCount / Math.max(stats.totalOrders, 1)) * 100,
  );
  const waitingPercent = Math.round(
    (stats.waitingCount / Math.max(stats.totalOrders, 1)) * 100,
  );

  return (
    <div className="w-full space-y-5 sm:space-y-6">
      {/* 4 KARTU RINGKASAN */}
      <div className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#1d3b2c]/15 bg-gradient-to-br from-[#163023] via-[#1f4432] to-[#295740] p-4 text-[#f7f5ef] sm:p-5">
          <p className="text-xs text-emerald-100/75">
            Total Transaksi Berhasil
          </p>
          <p className="mt-2 break-words text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {formatRupiah(stats.totalRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-[#e5c98b]">
            {stats.successCount} dari {stats.totalOrders} order sukses
          </p>
        </div>

        <div className="rounded-2xl border border-[#294f3c]/15 bg-[#e5efe8] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#294f3c]">Total Orderan</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-[#142c20] sm:text-2xl">
            {stats.totalOrders} Pesanan
          </p>
          <p className="mt-1.5 text-xs text-[#3f6b54]">
            Klik baris order untuk detail
          </p>
        </div>

        <div className="rounded-2xl border border-[#c7a35c]/30 bg-[#f8f1e1] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#75581d]">
            Menunggu Verifikasi
          </p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-[#594112] sm:text-2xl">
            {stats.waitingCount} Order
          </p>
          <p className="mt-1.5 text-xs text-[#8a6a28]">
            Perlu konfirmasi pembayaran
          </p>
        </div>

        <div className="rounded-2xl border border-[#294f3c]/12 bg-[#faf8f3] p-4 sm:p-5">
          <p className="text-xs font-medium text-stone-500">Transaksi Gagal</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-rose-700 sm:text-2xl">
            {stats.failedCount} Order
          </p>
          <p className="mt-1.5 text-xs text-stone-400">
            Kedaluwarsa / dibatalkan
          </p>
        </div>
      </div>

      {/* GRID ASIMETRIS */}
      <div className="grid w-full gap-5 sm:gap-6 xl:grid-cols-3">
        <section className="min-w-0 rounded-2xl border border-[#193526]/12 bg-[#faf8f3] p-4 sm:p-6 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-stone-900 sm:text-base">
                Orderan Terbaru
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Ketuk atau klik data mana saja untuk melihat detail lengkap.
              </p>
            </div>
            <Link
              href="/admin/transaksi"
              className="shrink-0 rounded-xl bg-[#e5efe8] px-3 py-2 text-xs font-medium text-[#193526] transition hover:bg-[#d5e5da]"
            >
              Riwayat Transaksi
            </Link>
          </div>

          {/* TAMPILAN MOBILE: KARTU RINGKAS BERJARAK ANTI-TINDIH */}
          <div className="mt-4 space-y-3 md:hidden">
            {orders.map((order) => (
              <div
                key={order.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedOrderId(order.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedOrderId(order.id);
                  }
                }}
                className="cursor-pointer rounded-2xl border border-[#193526]/12 bg-[#f4f1ea] p-4 transition hover:border-[#193526]/30 hover:bg-[#ece7dc]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold text-[#193526]">
                      {order.id}
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-stone-900">
                      {order.customer}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium ${getStatusStyle(
                      order.status,
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#193526]/10 pt-3 text-xs">
                  <span className="min-w-0 truncate text-stone-600">
                    {order.packageName}
                  </span>
                  <span className="shrink-0 font-semibold text-stone-900">
                    {formatRupiah(order.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* TAMPILAN TABLET & DESKTOP: BARIS KLIKABLE */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#193526]/12 text-stone-400">
                  <th className="pb-3 pr-3 font-medium">ID Order</th>
                  <th className="pb-3 px-3 font-medium">Pemesan &amp; Paket</th>
                  <th className="pb-3 px-3 font-medium">Nominal</th>
                  <th className="pb-3 pl-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#193526]/8">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className="cursor-pointer transition hover:bg-[#f2ede2]"
                  >
                    <td className="py-3.5 pr-3 font-mono text-[11px] font-semibold text-stone-800">
                      {order.id}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-medium text-stone-900">
                        {order.customer}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {order.packageName}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-stone-900">
                      {formatRupiah(order.amount)}
                    </td>
                    <td className="py-3.5 pl-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusStyle(
                          order.status,
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* PANEL SAMPING */}
        <aside className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-[#193526]/12 bg-[#f3f7f4] p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-[#142c20]">
              Komposisi Transaksi
            </h3>
            <p className="mt-0.5 text-xs text-stone-500">
              Proporsi status orderan saat ini.
            </p>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <div className="mb-1 flex justify-between gap-2">
                  <span className="font-medium text-[#193526]">Sukses</span>
                  <span className="text-stone-600">{successPercent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#dce7e0]">
                  <div
                    className="h-full rounded-full bg-[#244e38]"
                    style={{ width: `${successPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between gap-2">
                  <span className="font-medium text-[#75581d]">Menunggu</span>
                  <span className="text-stone-600">{waitingPercent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#efe5ce]">
                  <div
                    className="h-full rounded-full bg-[#c7a35c]"
                    style={{ width: `${waitingPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#193526]/12 bg-[#faf8f3] p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-stone-900">
              Alur Kerja Cepat
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <Link
                href="/admin/resi"
                className="rounded-xl border border-[#193526]/12 bg-[#f4f0e6] px-3 py-2.5 text-center font-medium text-stone-800 transition hover:bg-[#eae3d3]"
              >
                Kirim Resi
              </Link>
              <Link
                href="/admin/manual"
                className="rounded-xl border border-[#193526]/12 bg-[#e5efe8] px-3 py-2.5 text-center font-medium text-[#193526] transition hover:bg-[#d6e5db]"
              >
                Buat Manual
              </Link>
              <Link
                href="/admin/live"
                className="rounded-xl border border-[#193526]/12 bg-[#e5efe8] px-3 py-2.5 text-center font-medium text-[#193526] transition hover:bg-[#d6e5db]"
              >
                Undangan Live
              </Link>
              <Link
                href="/admin/pengguna"
                className="rounded-xl border border-[#193526]/12 bg-[#f4f0e6] px-3 py-2.5 text-center font-medium text-stone-800 transition hover:bg-[#eae3d3]"
              >
                Kelola Akun
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* MODAL DETAIL INFORMASI DATA */}
      {selectedOrder && (
        <div
          onClick={() => setSelectedOrderId(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0d1c14]/45 p-3 backdrop-blur-[1px] sm:items-center sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#193526]/15 bg-[#faf8f3] p-5 text-stone-800 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#193526]/10 pb-4">
              <div className="min-w-0">
                <span className="font-mono text-xs font-semibold text-[#294f3c]">
                  {selectedOrder.id}
                </span>
                <h3 className="mt-1 break-words text-lg font-semibold text-stone-900">
                  {selectedOrder.customer}
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  {selectedOrder.date}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Tutup modal"
                className="shrink-0 rounded-xl border border-[#193526]/12 bg-[#efeae0] px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-[#e4ddd0]"
              >
                Tutup
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f3f7f4] p-3">
                <span className="text-stone-500">Status Transaksi</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusStyle(
                    selectedOrder.status,
                  )}`}
                >
                  {selectedOrder.status}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#193526]/10 bg-[#f7f5ef] p-3">
                  <p className="text-[11px] text-stone-400">Nominal</p>
                  <p className="mt-1 text-sm font-semibold text-stone-900">
                    {formatRupiah(selectedOrder.amount)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#193526]/10 bg-[#f7f5ef] p-3">
                  <p className="text-[11px] text-stone-400">Metode Bayar</p>
                  <p className="mt-1 text-sm font-medium text-stone-800">
                    {selectedOrder.channel}
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-[#193526]/10 bg-[#f7f5ef] p-3.5">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
                  <span className="text-stone-400">Paket</span>
                  <span className="break-words font-medium text-stone-800 sm:text-right">
                    {selectedOrder.packageName}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
                  <span className="text-stone-400">Email</span>
                  <span className="break-all text-stone-700 sm:text-right">
                    {selectedOrder.email}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
                  <span className="text-stone-400">No. HP / WA</span>
                  <span className="font-mono text-stone-700 sm:text-right">
                    {selectedOrder.phone}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
                  <span className="text-stone-400">Slug Undangan</span>
                  <span className="font-mono text-[#294f3c] sm:text-right">
                    reka.id/{selectedOrder.slug}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
                  <span className="text-stone-400">Nomor Resi</span>
                  <span className="font-mono text-stone-800 sm:text-right">
                    {selectedOrder.resi}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#193526]/10 bg-[#f3ede0]/60 p-3.5">
                <p className="text-[11px] font-medium text-stone-500">
                  Catatan Pesanan
                </p>
                <p className="mt-1 break-words leading-relaxed text-stone-700">
                  {selectedOrder.notes}
                </p>
              </div>
            </div>

            {selectedOrder.status === "Menunggu" && (
              <div className="mt-5 flex flex-col gap-2.5 border-t border-[#193526]/10 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedOrder.id, "Sukses")}
                  className="flex-1 rounded-xl bg-[#193526] px-4 py-2.5 text-xs font-medium text-[#faf8f3] transition hover:bg-[#244c37]"
                >
                  Setujui Pembayaran
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedOrder.id, "Gagal")}
                  className="flex-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
                >
                  Tolak Pembayaran
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
