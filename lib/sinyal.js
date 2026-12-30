// Sambungan langsung ke Supabase Realtime. Yang lewat hanya tanda "ada yang
// baru", tanpa isi pesan. Isinya selalu diambil lewat server Reka, jadi token
// akun tetap tidak pernah terbaca di browser.
const DENYUT = 25000;
const CADANGAN = 8000;

// Saluran kecil untuk "sedang mengetik", menumpang sambungan yang sama
const tumpangan = new Map();
let aktif = null;

export function ikutSaluran(topik, saatPesan) {
  const nama = `realtime:reka-ketik-${topik}`;
  tumpangan.set(nama, saatPesan);
  aktif?.gabung(nama);
  return {
    kirim: (payload) =>
      aktif?.kirim(
        "broadcast",
        { type: "broadcast", event: "ketik", payload },
        nama,
      ),
    tutup: () => {
      tumpangan.delete(nama);
      aktif?.kirim("phx_leave", {}, nama);
    },
  };
}

export function bukaSinyal({ alamat, kunci, topik }, saatBaru) {
  let ws;
  let denyut;
  let ulang;
  let gagal = 0;
  let tersambung = false;
  let berhenti = false;
  const kirim = (event, payload = {}, t = "phoenix") =>
    ws?.readyState === 1 &&
    ws.send(
      JSON.stringify({ topic: t, event, payload, ref: String(Date.now()) }),
    );

  const gabung = (nama) =>
    kirim(
      "phx_join",
      {
        config: {
          broadcast: { ack: false, self: false },
          presence: { key: "" },
          private: false,
        },
      },
      nama,
    );
  aktif = { kirim, gabung };
  const utama = `realtime:reka-${topik}`;

  const sambung = () => {
    if (berhenti || document.hidden || !navigator.onLine) return;
    clearTimeout(ulang);
    try {
      ws = new WebSocket(`${alamat}?apikey=${kunci}&vsn=1.0.0`);
    } catch {
      return;
    }
    const ini = ws;
    ws.onopen = () => {
      gabung(utama);
      tumpangan.forEach((_, nama) => gabung(nama));
      clearInterval(denyut);
      denyut = setInterval(() => kirim("heartbeat"), DENYUT);
    };
    ws.onmessage = (e) => {
      const p = JSON.parse(e.data);
      if (tumpangan.has(p.topic)) {
        if (p.event === "broadcast")
          tumpangan.get(p.topic)(p.payload?.payload ?? {});
        return;
      }
      if (p.event === "broadcast") saatBaru();
      else if (
        p.event === "phx_reply" &&
        p.topic === utama &&
        p.payload.status === "ok"
      ) {
        tersambung = true;
        gagal = 0;
        // Mungkin ada yang masuk selama terputus
        saatBaru();
      }
    };
    ws.onclose = () => {
      if (ini !== ws) return;
      tersambung = false;
      clearInterval(denyut);
      if (!berhenti)
        ulang = setTimeout(sambung, Math.min(30000, 1000 * 2 ** gagal++));
    };
  };

  const lihat = () => {
    if (document.hidden) return;
    saatBaru();
    if (!ws || ws.readyState > 1) {
      gagal = 0;
      sambung();
    }
  };
  // Kalau sambungan langsungnya diblokir jaringan, tetap dicek berkala
  const cadangan = setInterval(
    () => !tersambung && !document.hidden && saatBaru(),
    CADANGAN,
  );
  document.addEventListener("visibilitychange", lihat);
  window.addEventListener("online", lihat);
  sambung();
  return () => {
    berhenti = true;
    if (aktif?.kirim === kirim) aktif = null;
    clearInterval(cadangan);
    clearInterval(denyut);
    clearTimeout(ulang);
    document.removeEventListener("visibilitychange", lihat);
    window.removeEventListener("online", lihat);
    ws?.close();
  };
}

// Dikirim Kerangka ke halaman chat yang sedang terbuka
export const KABAR_CHAT = "reka-chat";
