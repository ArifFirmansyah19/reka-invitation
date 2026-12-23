import Link from "next/link";
import { Kepala, Kosong } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import JawabanTamu from "@/components/pengguna/JawabanTamu";
import PilihSatu from "@/components/pengguna/PilihSatu";
import DaftarSuara from "@/components/suara/DaftarSuara";
import KirimWhatsApp from "@/components/tamu/KirimWhatsApp";
import {
  ambilPesanSuara,
  ambilSatuSaya,
  ambilTamu,
  ambilUndanganSaya,
} from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "Tamu, Reka" };

async function Kirim({ u }) {
  return (
    <KirimWhatsApp
      key={u.id}
      undangan={{
        id: u.id,
        wanita: u.wanita,
        pria: u.pria,
        tanggal_acara: u.tanggal_acara,
        pesan_wa: u.pesan_wa,
        keadaan: u.keadaan,
      }}
      tamu={await ambilTamu(u.id)}
      alamat={`${SITUS_TAMU}/u/${u.slug}`}
      batas={u.pesanan.batas_tamu}
    />
  );
}

async function Suara({ u }) {
  const pesan = await ambilPesanSuara(u.id);
  return (
    <div className="lg:max-w-3xl">
      {pesan.length ? (
        <DaftarSuara pesan={pesan} />
      ) : (
        <Kosong>
          Belum ada pesan suara. Tamu bisa merekam ucapan dari undanganmu kalau
          fitur ini dinyalakan.
        </Kosong>
      )}
      <Link
        href={`/user/undangan/${u.id}/suara`}
        className={`mt-4 ${gayaTombol("garis")}`}
      >
        Atur pesan suara
      </Link>
    </div>
  );
}

const BAGIAN = [
  ["daftar", "Daftar tamu", Kirim],
  [
    "ucapan",
    "Ucapan",
    ({ u }) => <JawabanTamu key={u.id} ucapan={u.ucapan} ringkas={u.ringkas} />,
  ],
  ["suara", "Pesan suara", Suara],
];

// Semua urusan tamu di satu tempat. Undangan terbaru dibuka lebih dulu.
export default async function Halaman({ searchParams }) {
  const { undangan: minta, lihat } = await searchParams;
  const undangan = await ambilUndanganSaya();
  if (!undangan.length)
    return (
      <>
        <Kepala judul="Tamu" />
        <Kosong>
          Belum ada undangan. Buat dulu, baru daftar tamunya bisa diisi.
        </Kosong>
        <Link href="/user/buat" className={`mt-4 ${gayaTombol("utama")}`}>
          Buat undangan
        </Link>
      </>
    );
  const dipilih = undangan.find((u) => u.id === minta) ?? undangan[0];
  const [bagian, , Isi] = BAGIAN.find(([id]) => id === lihat) ?? BAGIAN[0];
  const u = await ambilSatuSaya(dipilih.id);
  return (
    <>
      <Kepala judul="Tamu">Undangan {u.pasangan}</Kepala>
      <PilihSatu undangan={undangan} dipilih={u.id} bagian={bagian} />
      <nav
        aria-label="Bagian tamu"
        className="mb-6 flex border-b border-garis max-lg:mb-5 max-lg:rounded-full max-lg:border-0 max-lg:bg-white max-lg:p-1"
      >
        {BAGIAN.map(([id, nama]) => (
          <Link
            key={id}
            href={`/user/tamu?undangan=${u.id}&lihat=${id}`}
            aria-current={id === bagian ? "page" : undefined}
            className={`inline-flex min-h-11 items-center justify-center font-bold max-lg:flex-1 max-lg:rounded-full max-lg:text-[15px] lg:mr-8 lg:-mb-px lg:border-b-3 ${FOKUS} ${
              id === bagian
                ? "max-lg:bg-ceri max-lg:text-white lg:border-ceri"
                : "text-redup hover:text-ceri lg:border-transparent"
            }`}
          >
            {nama}
            {id === "ucapan" &&
              u.ringkas.jawaban > 0 &&
              ` ${u.ringkas.jawaban}`}
          </Link>
        ))}
      </nav>
      <Isi u={u} />
    </>
  );
}
