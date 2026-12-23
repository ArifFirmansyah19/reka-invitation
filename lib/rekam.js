// Merekam suara di browser tamu, lalu menjadikannya WAV satu saluran. WAV dipilih
// karena bisa langsung diputar di Google Drive, iPhone, maupun Android.
export const LAMA_MAKS = 60;
const LAJU = 22050;

const PESAN_IZIN = {
  NotAllowedError:
    "Izin mikrofonnya belum diberikan. Izinkan lewat pengaturan browser, lalu coba lagi.",
  NotFoundError: "Mikrofon tidak ditemukan di perangkat ini.",
  NotReadableError: "Mikrofonnya sedang dipakai aplikasi lain.",
};

export async function mulaiRekam() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    throw new Error(
      "Browser ini belum bisa merekam. Buka undangannya di Chrome atau Safari.",
    );
  const Konteks = window.AudioContext ?? window.webkitAudioContext;
  // Dibuat sebelum menunggu izin, supaya iPhone menganggapnya dari sentuhan
  const konteks = new Konteks();
  let aliran;
  try {
    aliran = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
  } catch (e) {
    konteks.close();
    throw new Error(PESAN_IZIN[e.name] ?? "Mikrofon belum bisa dibuka.");
  }
  await konteks.resume();
  const pengukur = konteks.createAnalyser();
  pengukur.fftSize = 1024;
  konteks.createMediaStreamSource(aliran).connect(pengukur);
  const contoh = new Float32Array(pengukur.fftSize);

  const perekam = new MediaRecorder(aliran);
  const potongan = [];
  perekam.ondataavailable = (e) => e.data.size && potongan.push(e.data);
  const berhenti = new Promise((beres) => (perekam.onstop = beres));
  perekam.start();

  const lepas = () => {
    aliran.getTracks().forEach((t) => t.stop());
    if (konteks.state !== "closed") konteks.close();
  };
  return {
    // Kerasnya suara saat ini, 0 sampai 1
    keras() {
      pengukur.getFloatTimeDomainData(contoh);
      const rata = contoh.reduce((n, x) => n + x * x, 0) / contoh.length;
      return Math.min(1, Math.sqrt(rata) * 5);
    },
    batal() {
      if (perekam.state !== "inactive") perekam.stop();
      lepas();
    },
    async selesai() {
      if (perekam.state !== "inactive") perekam.stop();
      await berhenti;
      try {
        const isi = await new Blob(potongan, {
          type: perekam.mimeType,
        }).arrayBuffer();
        return await jadikanWav(await konteks.decodeAudioData(isi));
      } finally {
        lepas();
      }
    },
  };
}

async function jadikanWav(suara) {
  const jumlah = Math.floor(Math.min(suara.duration, LAMA_MAKS) * LAJU);
  if (jumlah < LAJU / 2)
    throw new Error("Rekamannya terlalu pendek. Coba sekali lagi.");
  const olah = new OfflineAudioContext(1, jumlah, LAJU);
  const sumber = olah.createBufferSource();
  sumber.buffer = suara;
  sumber.connect(olah.destination);
  sumber.start();
  const data = (await olah.startRendering()).getChannelData(0);

  let puncak = 0;
  for (const x of data) puncak = Math.max(puncak, Math.abs(x));
  if (puncak < 0.01)
    throw new Error("Suaranya tidak terdengar. Dekatkan HP, lalu coba lagi.");
  // Rekaman yang pelan dikeraskan sewajarnya
  const kali = Math.min(6, 0.9 / puncak);

  const isi = new DataView(new ArrayBuffer(44 + jumlah * 2));
  const tulis = (dari, teks) =>
    [...teks].forEach((h, i) => isi.setUint8(dari + i, h.charCodeAt(0)));
  tulis(0, "RIFF");
  isi.setUint32(4, 36 + jumlah * 2, true);
  tulis(8, "WAVEfmt ");
  isi.setUint32(16, 16, true);
  isi.setUint16(20, 1, true);
  isi.setUint16(22, 1, true);
  isi.setUint32(24, LAJU, true);
  isi.setUint32(28, LAJU * 2, true);
  isi.setUint16(32, 2, true);
  isi.setUint16(34, 16, true);
  tulis(36, "data");
  isi.setUint32(40, jumlah * 2, true);
  data.forEach((x, i) =>
    isi.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x * kali)) * 32767, true),
  );
  return {
    berkas: new Blob([isi.buffer], { type: "audio/wav" }),
    detik: Math.round(jumlah / LAJU),
  };
}
