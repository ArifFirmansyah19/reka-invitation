import BingkaiFormulir from "@/components/formulir/BingkaiFormulir";
import IsiFormulir from "@/components/formulir/IsiFormulir";
import { ambilKatalog } from "@/lib/katalog";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = {
  title: "Minta dibuatkan undangan, Reka",
  description:
    "Isi nama, acara, alamat, dan foto. Admin Reka yang menyusun undangannya.",
};

// Link umum, sama untuk semua pelanggan. Dibuka dari tombol di halaman depan
// atau dari WhatsApp. Isiannya baru tersimpan setelah mereka menekan Simpan.
export default async function Halaman({ searchParams }) {
  const [
    { tema: pilihan },
    { tema, lagu, bingkai, hargaBooth, hargaSuara, hargaGaleri },
  ] = await Promise.all([searchParams, ambilKatalog()]);
  const siap = tema.filter((t) => t.siap);
  return (
    <BingkaiFormulir>
      <IsiFormulir
        awal={{
          nama: "",
          whatsapp: "",
          email: "",
          permintaan: "",
          status: "baru",
        }}
        undangan={{
          id: "",
          slug: "baru",
          tema_id: (siap.find((t) => t.id === pilihan) ?? siap[0]).id,
          lagu_id: "",
          wanita: "",
          pria: "",
          tanggal_acara: "",
          isi: {},
        }}
        tema={siap}
        lagu={lagu}
        alamatFoto={alamatBerkas("undangan", "")}
        bingkai={bingkai}
        harga={{ booth: hargaBooth, suara: hargaSuara, galeri: hargaGaleri }}
      />
    </BingkaiFormulir>
  );
}
