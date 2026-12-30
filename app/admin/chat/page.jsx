import BingkaiAdmin from "@/components/chat/BingkaiAdmin";

export const metadata = { title: "Chat, Admin Reka" };

export default function Halaman() {
  return (
    <BingkaiAdmin>
      <p className="m-auto text-redup">Pilih obrolan di kiri.</p>
    </BingkaiAdmin>
  );
}
