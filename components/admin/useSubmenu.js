import { useState } from "react";
import { didalam } from "./menu";

// Submenu terbuka sendiri kalau halaman yang dibuka ada di dalamnya
export function useSubmenu(m, jalur) {
  const [buka, setBuka] = useState(() => didalam(jalur, m));
  const [lama, setLama] = useState(jalur);
  if (lama !== jalur) {
    setLama(jalur);
    if (didalam(jalur, m)) setBuka(true);
  }
  return [buka, setBuka];
}
