"use client";

import { BellRing, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  KABAR_NOTIF,
  ingatMati,
  keadaanNotif,
  matikanNotif,
  nyalakanNotif,
} from "@/lib/pemberitahuan";
import { cabutNotif, cobaNotif, pasangNotif } from "./aksi";
import { gayaTombol } from "./gaya";

const KET = {
  mati: "Pesanan dan pembayaran baru muncul di layar HP, seperti pesan WhatsApp. Aplikasinya tidak perlu dibuka.",
  nyala:
    "Pesanan, bukti bayar, dan undangan yang siap disetujui muncul di sini.",
  ditolak:
    "Notifikasi Reka diblokir di perangkat ini. Buka pengaturan browser atau aplikasi Reka, pilih Notifikasi, lalu izinkan.",
  pasang_dulu:
    "Di iPhone, pasang dulu Reka ke Layar Utama lewat tombol Bagikan di Safari. Buka dari ikonnya, lalu kembali ke halaman ini.",
  tak_bisa:
    "Browser ini belum mendukung notifikasi. Buka lewat Chrome di Android atau laptop.",
};

// ringkas: dipakai di halaman Ringkasan, hilang sendiri kalau sudah menyala
export default function NotifHP({ kunci, ringkas = false }) {
  const [status, setStatus] = useState(null);
  const [sibuk, setSibuk] = useState(false);
  const [kabar, setKabar] = useState("");

  useEffect(() => {
    let batal = false;
    const cek = () =>
      keadaanNotif()
        .catch(() => "tak_bisa")
        .then((s) => !batal && setStatus(s));
    cek();
    window.addEventListener(KABAR_NOTIF, cek);
    return () => {
      batal = true;
      window.removeEventListener(KABAR_NOTIF, cek);
    };
  }, []);

  const jalankan = (kerja) => async () => {
    setSibuk(true);
    setKabar("");
    try {
      await kerja();
    } catch {
      setKabar("Belum berhasil. Cek internet, lalu coba lagi.");
    }
    setStatus(await keadaanNotif().catch(() => "tak_bisa"));
    setSibuk(false);
  };
  const nyalakan = jalankan(async () => {
    const l = await nyalakanNotif(kunci);
    if (!l) return;
    const hasil = await pasangNotif(l);
    if (hasil.galat) {
      await matikanNotif();
      setKabar(hasil.galat);
      return;
    }
    ingatMati(false);
    await cobaNotif();
    setKabar("Contoh notifikasinya sedang dikirim ke perangkat ini.");
  });
  const matikan = jalankan(async () => {
    ingatMati(true);
    const alamat = await matikanNotif();
    if (alamat) await cabutNotif(alamat);
  });
  const coba = jalankan(async () => {
    const hasil = await cobaNotif();
    setKabar(hasil.galat ?? hasil.pesan);
  });

  if (!status || (ringkas && ["nyala", "tak_bisa"].includes(status)))
    return ringkas ? null : <div className="mb-6 min-h-40" />;
  const nyala = status === "nyala";
  return (
    <section
      className={`rounded-2xl p-5 md:p-6 lg:rounded-lg ${ringkas ? "mt-4 lg:mt-6" : "mb-6"} ${nyala ? "bg-hijau-muda text-hijau-tua" : "bg-white lg:border lg:border-garis"}`}
    >
      <div className="flex gap-4">
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-xl ${nyala ? "bg-white" : "bg-ceri-muda text-ceri"}`}
        >
          {nyala ? (
            <Check aria-hidden="true" size={24} strokeWidth={3} />
          ) : (
            <BellRing aria-hidden="true" size={24} />
          )}
        </span>
        <div className="min-w-0">
          <h2 className="text-lg leading-tight font-bold tracking-[-0.02em]">
            {nyala
              ? "Notifikasi menyala di perangkat ini"
              : "Nyalakan notifikasi di perangkat ini"}
          </h2>
          <p className={`mt-1 text-pretty ${nyala ? "" : "text-redup"}`}>
            {KET[status]}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {status === "mati" && (
          <button
            type="button"
            disabled={sibuk || !kunci}
            onClick={nyalakan}
            className={`max-sm:w-full ${gayaTombol("utama")}`}
          >
            {sibuk ? "Menyalakan" : "Nyalakan"}
          </button>
        )}
        {status === "pasang_dulu" && (
          <Link href="/aplikasi" className={gayaTombol("garis")}>
            Lihat cara pasang
          </Link>
        )}
        {nyala && (
          <>
            <button
              type="button"
              disabled={sibuk}
              onClick={coba}
              className={gayaTombol("teks")}
            >
              Kirim percobaan
            </button>
            <button
              type="button"
              disabled={sibuk}
              onClick={matikan}
              className={gayaTombol("teks")}
            >
              Matikan
            </button>
          </>
        )}
        <p role="status" className="font-semibold empty:hidden">
          {kabar}
        </p>
      </div>
    </section>
  );
}
