import { FileQuestion } from "lucide-react";
import { gayaTombol } from "./gaya";

// Alamatnya salah, atau isinya milik akun lain. Sengaja tidak dibedakan, supaya
// orang tidak bisa menebak undangan mana yang ada.
export default function TidakAda({ className = "" }) {
  return (
    <div
      className={`mx-auto flex max-w-md flex-col items-center justify-center px-5 py-16 text-center ${className}`}
    >
      <span className="grid size-16 place-items-center rounded-full bg-ceri-muda text-ceri">
        <FileQuestion aria-hidden="true" size={30} />
      </span>
      <h1 className="mt-5 text-2xl font-bold tracking-[-0.03em]">
        Halaman ini tidak bisa dibuka
      </h1>
      <p className="mt-2 text-pretty text-redup">
        Alamatnya salah, sudah dihapus, atau bukan milik akunmu.
      </p>
      {/* Bukan Link: /buka menentukan halaman sesuai akunnya */}
      <a href="/buka" className={`mt-6 ${gayaTombol("utama")}`}>
        Kembali
      </a>
    </div>
  );
}
