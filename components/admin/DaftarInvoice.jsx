import Link from "next/link";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { tambahanInvoice } from "@/lib/tagihan";
import { uraiTanggal } from "@/lib/tanggal";
import { Status, nomorInvoice } from "./Bagian";
import Saringan from "./Saringan";

const keadaan = (p) =>
  p.lunas_pada ? "lunas" : p.status === "batal" ? "batal" : "belum";

const totalInvoice = (p) =>
  tambahanInvoice(p).reduce((n, t) => n + t.harga, p.harga);

export default function DaftarInvoice({ pesanan, dipilih }) {
  return (
    <Saringan
      status={["belum", "lunas", "batal"]}
      kosong="Belum ada invoice. Invoice dibuat otomatis untuk tiap pesanan."
      butir={pesanan.map((p) => ({
        kunci: p.id,
        status: keadaan(p),
        kata: `${nomorInvoice(p)} ${p.nama} ${p.pasangan} ${p.email}`,
        isi: (
          <Link
            href={`/admin/invoice?no=${p.nomor}#lembar`}
            aria-current={p.nomor === dipilih ? "true" : undefined}
            className={`grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1 px-3 py-3.5 ${FOKUS} ${
              p.nomor === dipilih ? "bg-ceri-muda" : "hover:bg-kabut/70"
            }`}
          >
            <span className="font-bold">{nomorInvoice(p)}</span>
            <span className="justify-self-end">
              <Status id={keadaan(p)} />
            </span>
            <span className="text-sm text-redup">
              {p.nama}, {uraiTanggal(p.masuk).pendek}
            </span>
            <span className="text-right font-semibold">
              {rupiah(totalInvoice(p))}
            </span>
          </Link>
        ),
      }))}
    />
  );
}
