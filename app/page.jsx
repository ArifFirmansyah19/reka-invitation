import { PenyediaKatalog } from "@/components/Katalog";
import Landing from "@/components/landing/Landing";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";

export default async function HomePage() {
  return (
    <div className={fontTema}>
      <PenyediaKatalog nilai={await ambilKatalog()}>
        <Landing />
      </PenyediaKatalog>
    </div>
  );
}
