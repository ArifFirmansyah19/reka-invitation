import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { tautanWhatsApp } from "@/lib/kontak";
import { HargaCoret } from "@/components/HargaTema";
import { rupiah } from "@/lib/paket";
import { tambahanInvoice, totalPesanan } from "@/lib/tagihan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Baris, CARA, Status, waktuAcara } from "./Bagian";
import { FormAksi, Kolom, TombolAksi } from "./Formulir";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";
import { aturPesanan, hapusPesanan, simpanCatatan, ubahHarga } from "./aksi";

export default function DetailPesanan({ p, pemilik }) {
  const u = p.undangan;
  const wa = tautanWhatsApp(
    p.whatsapp,
    `Halo ${p.nama}, saya admin Reka. Soal pesanan nomor ${p.nomor}:`,
  );
  const lunas = Boolean(p.lunas_pada);
  const tambahan = tambahanInvoice(p);
  const total = totalPesanan(p);
  const jalan = p.status !== "batal";
  return (
    <>
      <Link
        href="/admin/pesanan"
        className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke pesanan
      </Link>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] md:text-4xl">
          {p.pasangan}
        </h1>
        <Status id={p.status} />
        <Status id={lunas ? "lunas" : "belum"} />
      </div>

      <div className="mb-8 flex flex-wrap items-start gap-3">
        {u && u.status !== "dihapus" && (
          <Link
            href={`/admin/undangan/${u.id}`}
            className={gayaTombol("utama")}
          >
            Buka undangannya
          </Link>
        )}
        <Link
          href={`/admin/invoice?no=${p.nomor}#lembar`}
          className={gayaTombol("garis")}
        >
          Lihat invoice
        </Link>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={gayaTombol("garis")}
          >
            Chat WhatsApp
          </a>
        )}
      </div>

      <div className="grid gap-x-14 gap-y-10 xl:grid-cols-[1.3fr_1fr]">
        <dl className={`self-start ${DAFTAR}`}>
          <Baris nama="Nomor pesanan">{p.nomor}</Baris>
          <Baris nama="Pemesan">
            {p.nama}
            {p.email && (
              <span className="block font-normal break-all">{p.email}</span>
            )}
            {p.whatsapp && (
              <span className="block font-normal">+{p.whatsapp}</span>
            )}
          </Baris>
          <Baris nama="Tanggal pesan">{uraiTanggal(p.masuk).panjang}</Baris>
          <Baris nama="Paket dan harga">
            {p.paket_nama},{" "}
            <HargaCoret normal={p.harga_normal} harga={p.harga} />
            {(p.promo_nama || p.harga_khusus !== null) && (
              <span className="block font-normal text-redup">
                {p.harga_khusus !== null
                  ? `Harga khusus${p.alasan_khusus && `: ${p.alasan_khusus}`}`
                  : `Promo ${p.promo_nama}`}
              </span>
            )}
          </Baris>
          {tambahan.length > 0 && (
            <>
              <Baris nama="Tambahan">
                {tambahan.map((t) => (
                  <span key={t.id} className="block">
                    {t.nama}, {rupiah(t.harga)}
                  </span>
                ))}
              </Baris>
              <Baris nama="Total">
                <span className="text-xl">{rupiah(total)}</span>
              </Baris>
            </>
          )}
          <Baris nama="Cara membuat">{CARA[p.cara]}</Baris>
          {p.cara === "admin" && p.pengguna_id && (
            <Baris nama="Data pelanggan">
              {p.data_dikirim_pada
                ? `Lengkap, dikirim ${uraiTanggal(hariJakarta(p.data_dikirim_pada)).pendek}`
                : "Belum dikirim"}
            </Baris>
          )}
          {u && (
            <Baris nama="Tanggal acara">
              {uraiTanggal(u.tanggal_acara).panjang}{" "}
              <span className="font-normal text-redup">
                ({waktuAcara(p.sisa).toLowerCase()})
              </span>
            </Baris>
          )}
          <Baris nama="Revisi">
            {p.revisi_terpakai} dari {p.jatah_revisi} kali
            {p.revisi_terpakai > p.jatah_revisi && (
              <span className="block font-normal text-ceri">
                Sudah melewati jatah paketnya.
              </span>
            )}
          </Baris>
          {lunas && (
            <Baris nama="Dibayar">
              {uraiTanggal(hariJakarta(p.lunas_pada)).panjang}
              {p.metode_bayar && (
                <span className="block font-normal">{p.metode_bayar}</span>
              )}
            </Baris>
          )}
        </dl>

        <div className="flex flex-col gap-8">
          {jalan && !lunas && (
            <section className="rounded bg-kuning-muda p-5 max-lg:rounded-2xl">
              {p.buktiMenunggu && (
                <Link
                  href="/admin/pembayaran/pelanggan"
                  className={`mb-5 ${gayaTombol("utama")}`}
                >
                  Cek bukti bayar yang dikirim
                </Link>
              )}
              <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
                Catat pembayaran
              </h2>
              {tambahan.length > 0 && (
                <p className="mb-3">
                  Total <strong>{rupiah(total)}</strong>, undangan dan semua
                  tambahannya lunas sekaligus.
                </p>
              )}
              <TombolAksi
                aksi={aturPesanan}
                data={{ id: p.id, tindakan: "lunas", jumlah: total }}
                gaya="utama"
                yakin={`Pastikan ${rupiah(total)} dari ${p.nama} sudah masuk. Lanjutkan?`}
                isian={
                  <Kolom label="Dibayar lewat" className="w-full">
                    <input
                      name="metode"
                      maxLength={60}
                      placeholder="Misalnya transfer BCA atau QRIS"
                      className={KOLOM}
                    />
                  </Kolom>
                }
              >
                Tandai sudah bayar
              </TombolAksi>
              <div className="mt-5 border-t border-kuning-tua/25 pt-4">
                <TombolAksi
                  aksi={ubahHarga}
                  data={{ id: p.id }}
                  isian={
                    <>
                      <Kolom
                        label="Harga khusus"
                        ket={`Hanya untuk pesanan ini. Kosongkan untuk kembali ke harga normal ${rupiah(p.harga_normal)}.`}
                        className="w-full"
                      >
                        <input
                          name="harga"
                          type="number"
                          min={0}
                          step={1}
                          defaultValue={p.harga_khusus ?? ""}
                          className={KOLOM}
                        />
                      </Kolom>
                      <Kolom label="Alasan" className="w-full">
                        <input
                          name="alasan"
                          maxLength={200}
                          defaultValue={p.alasan_khusus}
                          placeholder="Misalnya saudara. Hanya terlihat admin."
                          className={KOLOM}
                        />
                      </Kolom>
                    </>
                  }
                >
                  Simpan harga khusus
                </TombolAksi>
              </div>
            </section>
          )}
          <section>
            <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
              Ubah status
            </h2>
            <div className="flex flex-col items-start gap-2.5">
              {p.status !== "dikerjakan" && (
                <TombolAksi
                  aksi={aturPesanan}
                  data={{
                    id: p.id,
                    tindakan: jalan || lunas ? "dikerjakan" : "buka",
                  }}
                >
                  {jalan ? "Tandai dikerjakan" : "Buka lagi pesanan ini"}
                </TombolAksi>
              )}
              {jalan && (
                <>
                  <TombolAksi
                    aksi={aturPesanan}
                    data={{ id: p.id, tindakan: "revisi" }}
                    yakin="Jatah revisi pelanggan ini akan terpakai satu. Lanjutkan?"
                  >
                    Pelanggan minta revisi
                  </TombolAksi>
                  {p.status !== "selesai" && (
                    <TombolAksi
                      aksi={aturPesanan}
                      data={{ id: p.id, tindakan: "selesai" }}
                    >
                      Tandai selesai
                    </TombolAksi>
                  )}
                  <TombolAksi
                    aksi={aturPesanan}
                    data={{ id: p.id, tindakan: "batal" }}
                    gaya="teks"
                    yakin="Pesanan dibatalkan dan undangannya tidak bisa dibuka tamu. Lanjutkan?"
                  >
                    Batalkan pesanan
                  </TombolAksi>
                </>
              )}
              {pemilik && !lunas && (
                <TombolAksi
                  aksi={hapusPesanan}
                  data={{ id: p.id }}
                  gaya="teks"
                  yakin="Pesanan, undangan, dan fotonya dihapus permanen dan tidak bisa dikembalikan. Lanjutkan?"
                >
                  Hapus permanen
                </TombolAksi>
              )}
            </div>
          </section>
          <FormAksi aksi={simpanCatatan} tombol="Simpan catatan">
            <input type="hidden" name="id" value={p.id} />
            <Kolom label="Catatan" ket="Hanya terlihat oleh admin.">
              <textarea
                name="catatan"
                rows={4}
                maxLength={2000}
                defaultValue={p.catatan}
                className={KOLOM}
              />
            </Kolom>
          </FormAksi>
        </div>
      </div>
    </>
  );
}
