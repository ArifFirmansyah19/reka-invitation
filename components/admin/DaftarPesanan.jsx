import Link from "next/link";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { tambahanInvoice, totalPesanan } from "@/lib/tagihan";
import { uraiTanggal } from "@/lib/tanggal";
import { CARA, Status, waktuAcara } from "./Bagian";
import Saringan from "./Saringan";

const Isi = ({ p }) => (
  <Link
    href={`/admin/pesanan/${p.nomor}`}
    className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 hover:bg-kabut/70 md:grid-cols-[1.4fr_1.3fr_1fr_150px] md:px-3 ${FOKUS}`}
  >
    <span>
      <span className="block text-lg leading-snug font-bold">{p.pasangan}</span>
      <span className="text-sm text-redup">
        No. {p.nomor}, {uraiTanggal(p.masuk).pendek}
      </span>
    </span>
    <span className="text-right md:order-last">
      <Status id={p.status} />
    </span>
    <span className="text-sm md:text-base">
      <span className="font-semibold">{p.paket_nama}</span>
      {tambahanInvoice(p).length > 0 && (
        <span className="block text-sm">
          +{" "}
          {tambahanInvoice(p)
            .map((t) => t.nama)
            .join(", ")}
        </span>
      )}
      <span className="block text-sm text-redup">{CARA[p.cara]}</span>
    </span>
    <span className="text-right text-sm md:text-left md:text-base">
      <span className="font-semibold">{rupiah(totalPesanan(p))}</span>
      <span className="block text-sm text-redup">
        Acara {waktuAcara(p.sisa).toLowerCase()}
      </span>
    </span>
  </Link>
);

export default function DaftarPesanan({ pesanan, awal }) {
  return (
    <Saringan
      status={["menunggu_bayar", "dikerjakan", "revisi", "selesai", "batal"]}
      awal={awal}
      kosong="Belum ada pesanan. Pesanan yang kamu buat akan muncul di sini."
      butir={pesanan.map((p) => ({
        kunci: p.id,
        status: p.status,
        kata: `${p.nomor} ${p.pasangan} ${p.nama} ${p.email} ${p.whatsapp}`,
        isi: <Isi p={p} />,
      }))}
    />
  );
}
