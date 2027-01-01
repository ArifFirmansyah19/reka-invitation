// Mode Susun: urutan bagian undangan, bagian yang disembunyikan, judul, dan
// kalimat yang diganti sendiri. Dipakai editor, penyimpanan, dan tampilannya.

import { daftarSiaran } from "./siaran";

export const NAMA_BAGIAN = {
  mundur: "Hitung mundur",
  kutipan: "Kutipan atau ayat",
  mempelai: "Kedua mempelai",
  acara: "Acara dan lokasi",
  turut: "Turut mengundang",
  busana: "Warna busana",
  cerita: "Cerita",
  galeri: "Galeri foto",
  booth: "RekaBooth",
  ucapan: "Kehadiran dan ucapan",
  suara: "RekaVoice",
  siaran: "Siaran langsung",
  hadiah: "Hadiah",
};
// Tanpa keduanya undangannya tidak berguna lagi buat tamu
export const WAJIB = ["mempelai", "acara"];

const UMUM = "turut busana cerita booth ucapan suara siaran hadiah";
const BIASA =
  "mundur kutipan mempelai acara turut busana cerita galeri booth ucapan suara siaran hadiah";

// Tiap bentuk tema: urutan bawaannya, lalu bagian yang judulnya bisa diganti.
// Yang tidak tertulis berarti menempel di pembuka tema itu.
const TABEL = Object.fromEntries(
  Object.entries({
    biasa: [BIASA, UMUM],
    penuh: [
      "kutipan mempelai mundur acara turut busana cerita galeri booth ucapan suara siaran hadiah",
      UMUM,
    ],
    temaram: [
      "kutipan mempelai mundur acara cerita galeri ucapan hadiah suara booth busana siaran turut",
      UMUM,
    ],
    seulanga: [
      "kutipan mempelai mundur acara galeri cerita hadiah ucapan suara booth siaran busana turut",
      `${UMUM} galeri`,
    ],
    playlist: [
      "mempelai cerita acara galeri turut busana booth siaran ucapan suara hadiah",
      `${UMUM} mempelai acara galeri`,
    ],
    tayang: [
      "mempelai cerita acara galeri turut busana booth siaran ucapan suara hadiah",
      `${UMUM} mempelai acara galeri`,
    ],
    linimasa: [
      "mempelai acara kutipan galeri ucapan suara turut busana booth siaran hadiah",
      "ucapan suara turut busana booth siaran hadiah",
    ],
    gulir: [
      "kutipan mempelai cerita mundur acara galeri ucapan suara turut busana booth siaran hadiah",
      "ucapan suara turut busana booth siaran hadiah",
    ],
    obrolan: [
      "mempelai cerita kutipan acara busana galeri siaran booth ucapan suara hadiah turut",
      "cerita ucapan suara hadiah turut",
    ],
  }).map(([id, [urut, judul]]) => [
    id,
    { urut: urut.split(" "), judul: judul.split(" ") },
  ]),
);
export const bagianTema = (susunan) => TABEL[susunan] ?? TABEL.biasa;

// Dulu Seulanga punya bagian "ayat" yang terpisah dari kutipan. Sekarang satu
// tempat saja, di letak ayatnya.
const satukanAyat = (daftar) =>
  Array.isArray(daftar) && daftar.includes("ayat")
    ? daftar
        .filter((id) => id !== "kutipan")
        .map((id) => (id === "ayat" ? "kutipan" : id))
    : daftar;

// Urutan lengkap untuk satu bentuk tema. Bagian yang belum pernah diatur masuk
// di belakang tetangga bawaannya, jadi ganti tema tidak menghilangkan bagian.
export function urutanBagian(susunan, atur) {
  const { urut: bawaan } = bagianTema(susunan);
  const hasil = (satukanAyat(atur?.urut) ?? []).filter((id) =>
    bawaan.includes(id),
  );
  if (!hasil.length) return bawaan;
  bawaan.forEach((id, i) => {
    if (!hasil.includes(id))
      hasil.splice(i ? hasil.indexOf(bawaan[i - 1]) + 1 : 0, 0, id);
  });
  return hasil;
}
export const disembunyikan = (atur, id) =>
  !WAJIB.includes(id) && Boolean(atur?.sembunyi?.includes(id));

// Berubah kalau ada bagian yang muncul atau hilang, untuk pemantau gulir
export const tandaSusun = (atur) =>
  [atur?.sembunyi ?? [], atur?.nyala ?? []].join("|");

// Tema yang selalu punya kutipan. Dipakai selama pengantin belum memilih
// sendiri, jadi begitu dipilih yang lain, ini yang diganti.
// Tulisan Arabnya jangan diubah tanpa mencocokkannya lagi dengan mushaf.
const KUTIPAN_BAWAAN = {
  seulanga: {
    arab: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِقَوْمٍ يَتَفَكَّرُونَ",
    teks: "Di antara tanda-tanda kebesaran-Nya, Dia menciptakan pasangan untukmu dari jenismu sendiri, supaya kamu merasa tenteram bersamanya. Dia menjadikan rasa kasih dan sayang di antara kamu. Sungguh, pada yang demikian itu ada tanda bagi kaum yang berpikir.",
    sumber: "QS. Ar-Rum: 21",
  },
};
export const kutipanBawaan = (susunan) => KUTIPAN_BAWAAN[susunan];

// Bagian pilihan yang sudah punya isi sungguhan. Ruang kosong tidak dihitung.
export const bagianTerisi = (isi, susunan) => ({
  kutipan: Boolean(
    isi.kutipan?.teks?.trim() ||
    isi.kutipan?.arab?.trim() ||
    kutipanBawaan(susunan),
  ),
  cerita: (isi.cerita ?? []).some((c) => c.judul?.trim() || c.isi?.trim()),
  turut: (isi.turut ?? []).some((t) => t.trim()),
  busana: Boolean(isi.busana?.catatan?.trim() || isi.busana?.warna?.length),
  siaran: daftarSiaran(isi.siaran).length > 0,
  hadiah: (isi.amplop ?? []).some((a) => a.nomor?.trim() || a.gambar),
});
export const dinyalakan = (atur, id) => Boolean(atur?.nyala?.includes(id));

// Menyalakan atau mematikan satu bagian. Yang dimatikan isinya tetap ada.
export function aturTampil(atur, id, nyala) {
  const tanpa = (daftar) => (daftar ?? []).filter((x) => x !== id);
  return {
    ...atur,
    nyala: nyala ? [...tanpa(atur?.nyala), id] : tanpa(atur?.nyala),
    sembunyi: nyala ? tanpa(atur?.sembunyi) : [...tanpa(atur?.sembunyi), id],
  };
}

export const judulGanti = (susunan, atur, id) =>
  (bagianTema(susunan).judul.includes(id) && atur?.judul?.[id]) || "";

// Untuk tema yang bagiannya berupa daftar: [{ id, judul, ... }]
export const susunDaftar = (daftar, susunan, atur) =>
  urutanBagian(susunan, atur)
    .filter((id) => !disembunyikan(atur, id))
    .map((id) => daftar.find((b) => b.id === id))
    .filter(Boolean)
    .map((b) => ({ ...b, judul: judulGanti(susunan, atur, b.id) || b.judul }));

// Isi bagian yang disembunyikan dikosongkan, supaya juga hilang dari tema yang
// menempelkannya di pembuka
export function sembunyikanIsi(data) {
  const sembunyi = (id) => disembunyikan(data.susun, id);
  return {
    ...data,
    ...(sembunyi("kutipan") && { kutipan: {} }),
    ...(sembunyi("cerita") && { cerita: [] }),
    ...(sembunyi("turut") && { turut: [] }),
    ...(sembunyi("busana") && { busana: {} }),
    ...(sembunyi("siaran") && { siaran: [] }),
    ...(sembunyi("hadiah") && { amplop: [] }),
  };
}

export const MAKS_KATA = { salam: 60, pembuka: 300, penutup: 300, judul: 40 };
const pendek = (nilai, maks) =>
  typeof nilai === "string" ? nilai.trim().slice(0, maks) : "";
const kenal = (daftar) => [
  ...new Set(
    (Array.isArray(daftar) ? daftar : []).filter((id) =>
      Object.hasOwn(NAMA_BAGIAN, id),
    ),
  ),
];

// Hanya yang diubah yang disimpan. Tanpa perubahan hasilnya {}.
export function rapikanSusun(m) {
  const urut = kenal(satukanAyat(m?.urut));
  const sembunyi = kenal(m?.sembunyi).filter((id) => !WAJIB.includes(id));
  // Dinyalakan pengantin, walaupun isinya belum ada
  const nyala = kenal(m?.nyala).filter((id) => !sembunyi.includes(id));
  const judul = Object.fromEntries(
    Object.keys(NAMA_BAGIAN)
      .map((id) => [id, pendek(m?.judul?.[id], MAKS_KATA.judul)])
      .filter(([, tulisan]) => tulisan),
  );
  const kata = Object.fromEntries(
    ["salam", "pembuka", "penutup"]
      .map((id) => [id, pendek(m?.[id], MAKS_KATA[id])])
      .filter(([, tulisan]) => tulisan),
  );
  return {
    ...(urut.length && { urut }),
    ...(sembunyi.length && { sembunyi }),
    ...(nyala.length && { nyala }),
    ...(Object.keys(judul).length && { judul }),
    ...kata,
  };
}
