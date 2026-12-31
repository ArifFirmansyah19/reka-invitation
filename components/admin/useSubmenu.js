import { useState } from "react";
import { didalam } from "./menu";

// Submenu selalu tertutup sampai ditekan. Tetap terbuka selama berpindah di
// dalamnya, dan menutup sendiri begitu pindah ke menu lain.
export function useSubmenu(m, jalur) {
  const [buka, setBuka] = useState(false);
  const [lama, setLama] = useState(jalur);
  if (lama !== jalur) {
    setLama(jalur);
    if (!didalam(jalur, m)) setBuka(false);
  }
  return [buka, setBuka];
}
