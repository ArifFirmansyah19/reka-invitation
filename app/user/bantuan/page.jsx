import Bantuan from "@/components/Bantuan";
import { gayaTombol } from "@/components/admin/gaya";
import { isiBantuan } from "@/lib/bantuan";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { penyediaAktif } from "@/lib/supabase";

export const metadata = { title: "Bantuan, Reka" };

export default async function Halaman() {
  const [katalog, google] = await Promise.all([
    ambilKatalog(),
    penyediaAktif("google"),
  ]);
  const kontak = katalog.admin.filter((a) => a.whatsapp);
  return (
    <>
      <Bantuan kelompok={isiBantuan({ ...katalog, google })} dalam />
      {kontak.length > 0 && (
        <section className="mt-12 rounded-2xl bg-kuning-muda p-5 lg:p-6">
          <h2 className="text-xl font-bold tracking-[-0.02em]">
            Belum ketemu jawabannya?
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {kontak.map((a) => (
              <a
                key={a.whatsapp}
                href={tautanWhatsApp(
                  a.whatsapp,
                  "Halo, saya butuh bantuan soal undangan saya di Reka.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={`max-sm:w-full ${gayaTombol("garis")}`}
              >
                WhatsApp {a.nama}
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
