import { useState } from "react";
import { didalam } from "./menu";

// Submenu terbuka kalau halaman yang dibuka ada di dalamnya, dan menutup
// sendiri begitu pindah ke menu lain
export function useSubmenu(m, jalur) {
  const [buka, setBuka] = useState(() => didalam(jalur, m));
  const [lama, setLama] = useState(jalur);
  if (lama !== jalur) {
    setLama(jalur);
    setBuka(didalam(jalur, m));
  }
  return [buka, setBuka];
}
