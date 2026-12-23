import Link from "next/link";
import { FOKUS } from "@/components/landing/gaya";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Status, waktuAcara } from "./Bagian";
import Saringan from "./Saringan";

const Isi = ({ u, tema }) => (
  <Link
    href={`/admin/undangan/${u.id}`}
    className={`grid items-center gap-x-6 gap-y-2 py-4 hover:bg-kabut/70 md:grid-cols-[1.3fr_1fr_1.3fr_190px] md:px-3 ${FOKUS}`}
  >
    <span>
      <span className="block text-lg leading-snug font-bold">{u.pasangan}</span>
      <span className="text-sm break-all text-redup">/u/{u.slug}</span>
    </span>
    <span className="text-sm md:text-base">
      <span className="font-semibold">{waktuAcara(u.sisa)}</span>
      <span className="block text-sm text-redup">Tema {tema}</span>
    </span>
    <span className="text-sm md:text-base">
      <span className="font-semibold">Dibuka {u.dibuka} kali</span>
      <span className="block text-sm text-redup">
        {u.pengunjung} tamu, {u.hadir} akan hadir
      </span>
    </span>
    <span className="md:text-right">
      <Status id={u.keadaan} />
      {u.berakhir_pada && (
        <span className="mt-1 block text-sm text-redup">
          {u.keadaan === "habis" ? "Habis" : "Sampai"}{" "}
          {uraiTanggal(hariJakarta(u.berakhir_pada)).pendek}
        </span>
      )}
    </span>
  </Link>
);

export default function DaftarUndangan({ undangan, tema, awal }) {
  return (
    <Saringan
      status={["draf", "menunggu", "aktif", "habis", "nonaktif"]}
      awal={awal}
      kosong="Belum ada undangan. Mulai dari menu Buat undangan."
      butir={undangan.map((u) => ({
        kunci: u.id,
        status: u.keadaan,
        kata: `${u.nomor} ${u.pasangan} ${u.nama} ${u.email} ${u.slug}`,
        isi: (
          <Isi
            u={u}
            tema={tema.find((t) => t.id === u.tema_id)?.nama ?? u.tema_id}
          />
        ),
      }))}
    />
  );
}
