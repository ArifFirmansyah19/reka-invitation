import { ChevronRight, Megaphone, Users } from "lucide-react";
import Link from "next/link";
import { Ajakan, Kepala, Kosong } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import JawabanTamu from "@/components/pengguna/JawabanTamu";
import PilihSatu from "@/components/pengguna/PilihSatu";
import DaftarSuara from "@/components/suara/DaftarSuara";
import {
  ambilPesanSuara,
  ambilSatuSaya,
  ambilUndanganSaya,
} from "@/lib/pengguna";

export const metadata = { title: "Tamu, Reka" };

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
        Atur RekaVoice
      </Link>
    </div>
  );
}

const BAGIAN = [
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
        <Ajakan
          Ikon={Users}
          judul="Belum ada undangan"
          href="/user/buat"
          tombol="Buat undangan"
          buat
        >
          Jawaban hadir dan doa dari tamu akan muncul di sini.
        </Ajakan>
      </>
    );
  const dipilih = undangan.find((u) => u.id === minta) ?? undangan[0];
  const [bagian, , Isi] = BAGIAN.find(([id]) => id === lihat) ?? BAGIAN[0];
  const u = await ambilSatuSaya(dipilih.id);
  return (
    <>
      <Kepala judul="Tamu">Undangan {u.pasangan}</Kepala>
      <Link
        href={`/user/blast?undangan=${u.id}`}
        className={`mb-4 flex items-center gap-3.5 rounded-2xl bg-hijau-tua p-4 text-white transition-colors hover:bg-hijau-gelap lg:max-w-3xl lg:rounded-lg ${FOKUS}`}
      >
        <Megaphone aria-hidden="true" size={24} className="shrink-0" />
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block text-lg font-bold">WA Blast</span>
          <span className="block text-white/85">
            Kirim undangan ke semua tamu
          </span>
        </span>
        <ChevronRight aria-hidden="true" size={22} className="shrink-0" />
      </Link>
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
