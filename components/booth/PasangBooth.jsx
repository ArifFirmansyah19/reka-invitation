"use client";

import { Camera, Eye, PencilLine } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  FormAksi,
  Jendela,
  Kolom,
  TombolAksi,
} from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { rupiah } from "@/lib/paket";
import { pasangTulisan } from "@/lib/susunan";
import { sesudahPasang } from "@/lib/tambahan";
import { uraiTanggal } from "@/lib/tanggal";
import KisiTemplate, { BarPilihan } from "./KisiTemplate";
import MiniStrip from "./MiniStrip";
import TanyaDrive from "./TanyaDrive";
import UbahTulisan from "./UbahTulisan";
import { pasangBooth, simpanDrafBooth } from "./aksi";

const KOLOM_DATA = [
  ["wanita", "Nama pertama"],
  ["pria", "Nama kedua"],
  ["tanggal", "Tanggal di foto"],
];

// Membuka RekaBooth sungguhan dengan datanya sendiri, tanpa mengirim fotonya
function TombolCoba({ onCoba, children }) {
  const [membuka, setMembuka] = useState(false);
  return (
    <button
      type="button"
      disabled={membuka}
      onClick={() => {
        setMembuka(true);
        onCoba();
      }}
      className={gayaTombol("garis")}
    >
      <Camera aria-hidden="true" size={18} />
      {membuka ? "Membuka" : children}
    </button>
  );
}

// Langkah 1: nama dan tanggal yang tercetak di fotonya
function JendelaData({ d, nilai, pilih, bawaan, onSimpan, onTutup }) {
  return (
    <Jendela judul="Isi data fotonya" onTutup={onTutup}>
      <FormAksi
        aksi={async (_, isi) => {
          // Yang sama dengan data undangan tidak disimpan, supaya tetap ikut
          // berubah kalau undangannya diedit
          const baru = { ...nilai };
          for (const [id] of KOLOM_DATA) {
            const teks = String(isi.get(id) ?? "").trim();
            if (teks && teks !== bawaan[id]) baru[id] = teks;
            else delete baru[id];
          }
          const hasil = await simpanDrafBooth(d.id, baru, pilih);
          if (hasil.pesan) onSimpan(baru);
          return hasil;
        }}
        tombol="Simpan dan pilih template"
      >
        <p className="mb-5 text-redup">
          Tulisan ini tercetak di foto tamu. Masih bisa diubah kapan saja.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {KOLOM_DATA.map(([id, label]) => (
            <Kolom
              key={id}
              label={label}
              className={id === "tanggal" ? "col-span-2" : ""}
            >
              <input
                name={id}
                defaultValue={nilai[id] ?? bawaan[id]}
                maxLength={id === "tanggal" ? 30 : 40}
                required
                autoComplete="off"
                className={KOLOM}
              />
            </Kolom>
          ))}
        </div>
      </FormAksi>
    </Jendela>
  );
}

// Langkah 3: melihat hasilnya besar-besar sebelum ditambahkan
function JendelaLihat({
  d,
  semua,
  pasangan,
  nilai,
  onUbah,
  onCoba,
  onData,
  onPasang,
  onTutup,
}) {
  const [menulis, setMenulis] = useState(false);
  return (
    <Jendela judul="Begini hasilnya" onTutup={onTutup}>
      {menulis ? (
        <UbahTulisan
          semua={semua}
          pasangan={pasangan}
          nilai={nilai}
          onUbah={onUbah}
          denganNama={false}
        />
      ) : (
        <ul
          className={`-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-7 md:px-7 ${semua.length < 3 ? "justify-center" : ""}`}
        >
          {pasangTulisan(semua, nilai).map((b) => (
            <li key={b.id} className="w-40 shrink-0 snap-center text-center">
              <span className="block shadow-[0_10px_28px_rgb(31_27_29/0.16)]">
                <MiniStrip bingkai={b} pasangan={pasangan} pas />
              </span>
              <span className="mt-2 mb-2 block font-bold">{b.nama}</span>
              <TombolCoba onCoba={() => onCoba(b.id)}>Coba</TombolCoba>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={onData} className={gayaTombol("teks")}>
          Ubah nama
        </button>
        <button
          type="button"
          onClick={() => setMenulis(!menulis)}
          className={gayaTombol("teks")}
        >
          {menulis ? "Lihat hasil" : "Ubah tulisan"}
        </button>
      </div>
      <div className="sticky bottom-0 -mx-5 mt-4 -mb-5 border-t border-garis bg-white px-5 py-3 md:-mx-7 md:-mb-7 md:px-7 [&_button]:w-full [&_form]:w-full">
        <TombolAksi
          aksi={async (lama, isi) => {
            const hasil = await pasangBooth(lama, isi);
            if (hasil.pesan) onPasang();
            return hasil;
          }}
          data={{
            id: d.id,
            pilihan: semua.map((b) => b.id).join(","),
            tulisan: JSON.stringify(nilai),
          }}
          gaya="utama"
        >
          Cocok, tambahkan ke undangan saya
        </TombolAksi>
      </div>
    </Jendela>
  );
}

// Memasang RekaBooth: isi data, pilih template, lihat hasilnya, lalu pilih
// tempat menyimpan fotonya. Data dan pilihannya tersimpan sebagai draf.
// dicoba: template yang barusan dicoba dan dipilih di halaman coba.
export default function PasangBooth({ d, bingkai, asal, dicoba }) {
  const router = useRouter();
  // Setelah ini benar, drafnya tidak disimpan otomatis lagi
  const terpasang = useRef(false);
  const [nilai, setNilai] = useState(d.draf?.tulisan ?? {});
  const [pilih, setPilih] = useState(() =>
    [...new Set([...(d.draf?.pilihan ?? []), dicoba])]
      .filter((id) => bingkai.some((b) => b.id === id))
      .slice(0, d.jatah),
  );
  const [jendela, setJendela] = useState(d.draf || dicoba ? "" : "data");
  // Drafnya disimpan dulu, supaya halaman coba memakai data yang terbaru
  const coba = async (id) => {
    terpasang.current = true;
    await simpanDrafBooth(d.id, nilai, pilih).catch(() => null);
    router.push(
      `/pratinjau/${d.id}/booth${id ? `?template=${encodeURIComponent(id)}` : ""}`,
    );
  };
  const bawaan = {
    wanita: d.wanita,
    pria: d.pria,
    tanggal: uraiTanggal(d.tanggal_acara).pendek,
  };
  const pasangan = {
    wanita: nilai.wanita || d.wanita,
    pria: nilai.pria || d.pria,
    tanggal: d.tanggal_acara,
  };
  const semua = pilih
    .map((id) => bingkai.find((b) => b.id === id))
    .filter(Boolean);
  const penuh = pilih.length >= d.jatah;

  // Pilihan template ikut tersimpan ke draf sebentar setelah berhenti mengetuk
  const pertama = useRef(true);
  useEffect(() => {
    if (pertama.current) return void (pertama.current = false);
    const jeda = setTimeout(() => {
      if (!terpasang.current)
        simpanDrafBooth(d.id, nilai, pilih).catch(() => null);
    }, 900);
    return () => clearTimeout(jeda);
  }, [d.id, nilai, pilih]);

  const selesai = (tersambung) =>
    router.push(sesudahPasang({ d, untuk: "booth", asal, tersambung }));

  return (
    <section>
      <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl bg-white p-4 lg:max-w-xl lg:rounded lg:border lg:border-garis">
        <div className="min-w-0">
          <p className="text-lg leading-tight font-bold wrap-anywhere">
            {pasangan.wanita} & {pasangan.pria}
          </p>
          <p className="text-redup">{nilai.tanggal || bawaan.tanggal}</p>
        </div>
        <button
          type="button"
          onClick={() => setJendela("data")}
          className={`shrink-0 gap-2 ${gayaTombol("teks")}`}
        >
          <PencilLine aria-hidden="true" size={17} />
          Ubah data
        </button>
      </div>
      <h2 className="text-xl font-bold tracking-[-0.02em]">
        Pilih templatenya
      </h2>
      <p className="mt-1 max-w-[60ch] text-redup">
        Boleh sampai {d.jatah}. Tamu bebas memilih salah satunya sebelum jepret.
      </p>
      <div className="mt-3 mb-5">
        <TombolCoba onCoba={() => coba()}>Coba semua pakai kamera</TombolCoba>
      </div>
      <KisiTemplate
        bingkai={pasangTulisan(bingkai, nilai)}
        pilih={pilih}
        penuh={penuh}
        pasangan={pasangan}
        onTekan={(id) =>
          setPilih((lama) =>
            lama.includes(id)
              ? lama.filter((x) => x !== id)
              : lama.length < d.jatah
                ? [...lama, id]
                : lama,
          )
        }
      />
      <BarPilihan
        ringkas={
          !pilih.length ? (
            "Ketuk template yang kamu suka"
          ) : d.termasuk ? (
            `${pilih.length} dipilih, gratis`
          ) : (
            <>
              <span className="block text-sm font-normal text-redup">
                {pilih.length} x {rupiah(d.satuan)}
              </span>
              <span className="block text-xl font-extrabold tracking-[-0.03em]">
                {rupiah(pilih.length * d.satuan)}
              </span>
            </>
          )
        }
      >
        {pilih.length > 0 && (
          <button
            type="button"
            onClick={() => setJendela("lihat")}
            className={gayaTombol("utama")}
          >
            <Eye aria-hidden="true" size={20} />
            Lihat hasilnya
          </button>
        )}
      </BarPilihan>
      {jendela === "data" && (
        <JendelaData
          d={d}
          nilai={nilai}
          pilih={pilih}
          bawaan={bawaan}
          onSimpan={(baru) => {
            setNilai(baru);
            setJendela("");
          }}
          onTutup={() => setJendela("")}
        />
      )}
      {jendela === "lihat" && semua.length > 0 && (
        <JendelaLihat
          d={d}
          semua={semua}
          pasangan={pasangan}
          nilai={nilai}
          onUbah={setNilai}
          onCoba={coba}
          onData={() => setJendela("data")}
          onPasang={() => {
            terpasang.current = true;
            if (d.drive.tersambung) selesai(true);
            else setJendela("drive");
          }}
          onTutup={() => setJendela("")}
        />
      )}
      {jendela === "drive" && (
        <Jendela
          judul="Fotonya mau disimpan di mana?"
          onTutup={() => selesai(false)}
        >
          <TanyaDrive
            d={d}
            untuk="booth"
            asal={asal}
            terpasang
            onNanti={() => selesai(false)}
          />
        </Jendela>
      )}
    </section>
  );
}
