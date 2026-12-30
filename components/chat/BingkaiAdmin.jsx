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
        <h1 className="sr-only">Chat</h1>
        <DaftarChat daftar={daftar} terpilih={terpilih} />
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
