import { ambilDaftarChat } from "@/lib/chat";
import { hariJakarta, waktuJakarta } from "@/lib/tanggal";
import DaftarChat from "./DaftarChat";

// "09.15" untuk hari ini, "29 Des" untuk sebelumnya
const kapan = (w) => {
  const jam = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(w));
  return hariJakarta(w) === hariJakarta()
    ? jam
    : waktuJakarta(w).replace(/[,\s]+\d{2}\.\d{2}$/, "");
};

// Laptop: daftar di kiri, obrolannya di kanan. HP: satu per satu.
export default async function BingkaiAdmin({ terpilih, children }) {
  const daftar = (await ambilDaftarChat()).map((o) => ({
    ...o,
    kapan: kapan(o.waktu),
  }));
  return (
    <div className="flex h-full min-h-0 gap-5">
      <section
        aria-label="Daftar chat"
        className={`min-h-0 flex-col lg:flex lg:w-84 lg:shrink-0 ${terpilih ? "hidden" : "flex w-full"}`}
      >
        <h1 className="mb-5 text-4xl font-bold tracking-[-0.03em] max-lg:sr-only">
          Chat
        </h1>
        <div className="relative min-h-0 overflow-y-auto rounded-2xl bg-white lg:flex-1 lg:rounded-lg lg:border lg:border-garis">
          <DaftarChat daftar={daftar} terpilih={terpilih} />
        </div>
      </section>
      <section
        aria-label="Obrolan"
        className={`min-h-0 min-w-0 flex-1 flex-col ${terpilih ? "flex" : "hidden lg:flex"}`}
      >
        {children}
      </section>
    </div>
  );
}
