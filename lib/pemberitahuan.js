// Menyalakan dan mematikan notifikasi di perangkat ini. Hanya di browser.
const dariB64 = (s) =>
  Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
    c.charCodeAt(0),
  );

// Diingat di perangkat ini kalau admin sengaja mematikannya
const MATI = "reka-notif-mati";
export const KABAR_NOTIF = "reka-notif";
// Tanda di tab ini sudah diperiksa sejak admin masuk
export const SUDAH_CEK = "reka-notif-cek";
export function ingatMati(mati) {
  try {
    if (mati) localStorage.setItem(MATI, "1");
    else localStorage.removeItem(MATI);
  } catch {
    // Penyimpanan browser ditutup, tidak ada yang perlu diingat
  }
}
export function notifDimatikan() {
  try {
    return localStorage.getItem(MATI) === "1";
  } catch {
    return false;
  }
}

const iPhone = () =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  // iPad terbaru mengaku sebagai Mac
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

async function langganan() {
  const sw = await navigator.serviceWorker?.getRegistration();
  return (await sw?.pushManager?.getSubscription()) ?? null;
}

// "nyala", "mati", "ditolak", "pasang_dulu" (iPhone), atau "tak_bisa"
export async function keadaanNotif() {
  if (!("PushManager" in window) || !("Notification" in window))
    return iPhone() ? "pasang_dulu" : "tak_bisa";
  if (Notification.permission === "denied") return "ditolak";
  return Notification.permission === "granted" && (await langganan())
    ? "nyala"
    : "mati";
}

export async function nyalakanNotif(kunci) {
  if ((await Notification.requestPermission()) !== "granted") return null;
  const sw = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const kunciServer = dariB64(kunci);
  let l = await sw.pushManager.getSubscription();
  const lama = l?.options.applicationServerKey;
  // Langganan dengan kunci lama tidak bisa dipakai lagi
  if (lama && new Uint8Array(lama).some((b, i) => b !== kunciServer[i])) {
    await l.unsubscribe();
    l = null;
  }
  l ??= await sw.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: kunciServer,
  });
  const { endpoint, keys } = l.toJSON();
  return { alamat: endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

// Mengembalikan alamatnya, supaya catatannya di server ikut dihapus
export async function matikanNotif() {
  try {
    sessionStorage.removeItem(SUDAH_CEK);
  } catch {
    // Penyimpanan browser ditutup
  }
  const l = await langganan();
  await l?.unsubscribe();
  return l?.endpoint ?? null;
}
