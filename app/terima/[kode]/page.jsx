import Link from "next/link";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { terimaUndangan } from "@/components/formulir/aksi";
import { Lambang } from "@/components/landing/Logo";
import { wajibMasuk } from "@/lib/akun";
import { rpcSaya } from "@/lib/pengguna";
import { uraiTanggal } from "@/lib/tanggal";

export const metadata = {
  title: "Terima undangan, Reka",
  robots: { index: false },
};

// Undangan yang dibuatkan admin pindah ke akun yang membuka link ini. Yang
// belum masuk diarahkan masuk atau daftar dulu, lalu kembali ke sini.
export default async function Halaman({ params }) {
  const { kode } = await params;
  const { peran, email } = await wajibMasuk(
    `/terima/${encodeURIComponent(kode)}`,
  );
  const { data: u } = await rpcSaya("lihat_serah", { p_kode: kode });
  return (
    <main className="grid min-h-dvh place-items-center bg-kabut p-4">
      <section className="w-full max-w-md rounded-3xl bg-white p-7 text-center">
        <Lambang className="mx-auto size-13" />
        {u ? (
          <>
            <p className="mt-5 text-redup">Undangan untuk akunmu</p>
            <h1 className="mt-1 text-[32px] leading-tight font-bold tracking-[-0.035em] text-balance">
              {u.wanita} &amp; {u.pria}
            </h1>
            <p className="mt-1">{uraiTanggal(u.tanggal_acara).panjang}</p>
            {peran === "pengguna" ? (
              <>
                <p className="mx-auto mt-4 max-w-[36ch] text-pretty text-redup">
                  Setelah disimpan, kamu bisa mengirimnya ke tamu dan melihat
                  siapa yang hadir dari akun{" "}
                  <strong className="wrap-anywhere text-tinta">{email}</strong>.
                </p>
                <div className="mt-6 [&_:is(form,button)]:w-full">
                  <TombolAksi
                    aksi={terimaUndangan}
                    data={{ kode }}
                    gaya="utama"
                  >
                    Simpan ke akunku
                  </TombolAksi>
                </div>
              </>
            ) : (
              <p className="mt-5 rounded-xl bg-kuning-muda p-4 text-kuning-tua">
                Kamu masuk sebagai admin. Kirim link ini ke pelanggan, supaya
                undangannya masuk ke akun dia.
              </p>
            )}
          </>
        ) : (
          <>
            <h1 className="mt-5 text-2xl leading-tight font-bold tracking-[-0.03em]">
              Link ini sudah tidak berlaku
            </h1>
            <p className="mt-2 text-redup">
              Mungkin undangannya sudah disimpan. Cek di halaman utamamu.
            </p>
            <Link href="/user" className={`mt-6 w-full ${gayaTombol("utama")}`}>
              Buka Dashboard
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
