"use client";

import { useEffect, useState } from "react";
import Konfeti from "./Konfeti";

// Kertas warna-warni waktu pertama kali dilihat. kunci: nama peristiwanya,
// diingat di perangkat ini supaya tidak terulang.
export default function RayakanSekali({ kunci }) {
  const [rayakan, setRayakan] = useState(false);
  useEffect(() => {
    const nama = `reka-rayakan-${kunci}`;
    try {
      if (localStorage.getItem(nama)) return;
      localStorage.setItem(nama, "1");
    } catch {
      return;
    }
    setRayakan(true);
  }, [kunci]);
  return rayakan && <Konfeti />;
}
