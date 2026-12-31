"use client";

import { BellRing, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";
import {
  KABAR_NOTIF,
  ingatMati,
  keadaanNotif,
  matikanNotif,
  notifDimatikan,
  nyalakanNotif,
} from "@/lib/pemberitahuan";
import { cabutNotifSaya, kunciNotifSaya, pasangNotifSaya } from "./aksi";

const KET = {
  mati: "Begitu disetujui, kabarnya muncul di layar. Halaman ini boleh ditutup.",
  ditolak: "Izinkan Reka lewat pengaturan browser kalau mau dikabari.",
  pasang_dulu:
    "Di iPhone, pasang dulu Reka ke Layar Utama, lalu buka dari ikonnya.",
};

// Izinnya hanya bisa diminta sesudah tombol ditekan, jadi dipanggil dari
// tombol kirim bukti
export function mintaIzin() {
  if (!("PushManager" in window) || !("Notification" in window)) return;
  if (Notification.permission !== "default") return;
  Notification.requestPermission()
    .then(() => window.dispatchEvent(new Event(KABAR_NOTIF)))
    .catch(() => null);
}

async function daftarkan() {
  const kunci = await kunciNotifSaya();
  const l = kunci && (await nyalakanNotif(kunci));
  if (!l) return false;
  return !(await pasangNotifSaya(l)).galat;
}

export default function KabariSaya() {
  const [status, setStatus] = useState(null);
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let batal = false;
    const cek = async () => {
      let s = await keadaanNotif().catch(() => "tak_bisa");
      // Sudah pernah diizinkan, jadi langsung dinyalakan
      if (
        ["mati", "nyala"].includes(s) &&
        Notification.permission === "granted" &&
        !notifDimatikan()
      )
        s = (await daftarkan().catch(() => false)) ? "nyala" : "mati";
      if (!batal) setStatus(s);
    };
    cek();
    window.addEventListener(KABAR_NOTIF, cek);
    return () => {
      batal = true;
      window.removeEventListener(KABAR_NOTIF, cek);
    };
  }, []);

  const nyalakan = async () => {
    setSibuk(true);
    setGagal(false);
    ingatMati(false);
    const jadi = await daftarkan().catch(() => false);
    const s = await keadaanNotif().catch(() => "tak_bisa");
    setStatus(jadi ? "nyala" : s === "nyala" ? "mati" : s);
    setGagal(!jadi && s !== "ditolak");
    setSibuk(false);
  };
  const matikan = async () => {
    setSibuk(true);
    ingatMati(true);
    const alamat = await matikanNotif().catch(() => null);
    if (alamat) await cabutNotifSaya(alamat).catch(() => null);
    setStatus("mati");
    setSibuk(false);
  };

  if (!status || status === "tak_bisa") return null;
  const nyala = status === "nyala";
  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-3 rounded-xl p-4 text-left ${nyala ? "bg-hijau-muda text-hijau-tua" : "bg-kabut"}`}
    >
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full bg-white ${nyala ? "" : "text-ceri"}`}
      >
        {nyala ? (
          <Check aria-hidden="true" size={20} strokeWidth={3} />
        ) : (
          <BellRing aria-hidden="true" size={20} />
        )}
      </span>
      <p
        role="status"
        className={`min-w-0 flex-1 ${nyala ? "basis-28" : "basis-44"} leading-snug`}
      >
        <strong className="block">
          {nyala
            ? "Notifikasi menyala"
            : status === "ditolak"
              ? "Notifikasi diblokir"
              : "Mau dikabari di perangkat ini?"}
        </strong>
        {gagal
          ? "Belum berhasil. Coba sekali lagi."
          : nyala
            ? "Kami kabari begitu disetujui."
            : KET[status]}
      </p>
      {(nyala || status === "mati") && (
        <button
          type="button"
          disabled={sibuk}
          onClick={nyala ? matikan : nyalakan}
          className={gayaTombol(nyala ? "teks" : "utama")}
        >
          {nyala ? "Matikan" : sibuk ? "Menyalakan" : "Kabari saya"}
        </button>
      )}
    </div>
  );
}
