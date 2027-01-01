import Link from "next/link";
import { Centang, Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import KolomEmail from "@/components/isian/KolomEmail";
import { rupiah } from "@/lib/paket";

export const PEMESAN_KOSONG = {
  nama: "",
  whatsapp: "",
  email: "",
  harga: "",
  lunas: "",
  metode: "",
  catatan: "",
};

// Khusus admin. Boleh diisi belakangan, undangannya tetap bisa disimpan.
export default function Pemesan({ isi, onUbah, tema, pesanan }) {
  const kolom = (nama) => ({
    value: isi[nama],
    onChange: (e) => onUbah({ ...isi, [nama]: e.target.value }),
    className: KOLOM,
  });
  return (
    <section aria-label="Data pemesan" className="max-w-3xl">
      <p className="mb-5 max-w-[56ch] text-redup">
        Boleh menyusul. Kalau namanya kosong, dipakai nama kedua mempelai.
      </p>
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <Kolom label="Nama pemesan" className="sm:col-span-2">
          <input
            maxLength={80}
            autoComplete="off"
            placeholder="Contoh: Naya Prameswari"
            {...kolom("nama")}
          />
        </Kolom>
        <Kolom label="WhatsApp">
          <input
            type="tel"
            maxLength={30}
            placeholder="Contoh: 0812 3456 7890"
            autoComplete="off"
            {...kolom("whatsapp")}
          />
        </Kolom>
        <KolomEmail
          value={isi.email}
          onUbah={(email) => onUbah({ ...isi, email })}
          placeholder="Contoh: naya@email.com"
          autoComplete="off"
        />
        <Kolom label="Catatan" className="sm:col-span-2">
          <textarea
            rows={3}
            maxLength={2000}
            placeholder="Contoh: minta foto galeri hitam putih"
            {...kolom("catatan")}
          />
        </Kolom>
      </div>
      {pesanan ? (
        <Link
          href={`/admin/pesanan/${pesanan.nomor}`}
          className={`mt-6 ${gayaTombol("garis")}`}
        >
          Harga dan pembayaran
        </Link>
      ) : (
        <div className="mt-8 grid gap-x-5 gap-y-4">
          <h2 className="text-xl font-bold tracking-[-0.02em]">
            Harga dan pembayaran
          </h2>
          <Kolom
            label="Harga khusus"
            ket={`Kosongkan untuk memakai harga ${tema.tarif.kelas.nama}, ${rupiah(tema.tarif.harga)}.`}
          >
            <input
              type="number"
              min={0}
              step={1}
              placeholder="Contoh: 60000"
              {...kolom("harga")}
            />
          </Kolom>
          <Centang
            nama="lunas"
            label="Sudah dibayar"
            checked={isi.lunas === "ya"}
            onChange={(e) =>
              onUbah({ ...isi, lunas: e.target.checked ? "ya" : "" })
            }
          />
          {isi.lunas === "ya" && (
            <Kolom label="Dibayar lewat">
              <input
                maxLength={60}
                placeholder="Contoh: transfer BCA"
                {...kolom("metode")}
              />
            </Kolom>
          )}
        </div>
      )}
    </section>
  );
}
