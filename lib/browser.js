// Halaman yang dilihat umum: halaman depan, undangan, demo, dan tema. Halaman
// yang butuh login (pratinjau, invoice) tetap di aplikasi, karena di iPhone
// login aplikasi tidak ikut terbawa ke browser.
const UMUM = /^\/($|(u|booth|demo|tema)\/)/;

export const diAplikasi = () =>
  matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true;

// Alamat yang memaksa HP membuka browser, bukan aplikasi yang sedang dipakai.
// Hasilnya null kalau cukup dibuka di tab baru.
export function alamatBrowser(url, agen) {
  if (/Android/.test(agen)) {
    const cadangan = encodeURIComponent(url);
    return `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${cadangan};end`;
  }
  const ios = /(?:iPhone|iPad).*? OS (\d+)_/.exec(agen);
  // Dikenal mulai iOS 17
  return ios && Number(ios[1]) >= 17 ? `x-safari-${url}` : null;
}

// Dipasang sekali di kerangka, jadi semua link umum berlaku sama
export function jagaTautan(e) {
  const a = e.target instanceof Element && e.target.closest("a[href]");
  if (!a || a.hasAttribute("download") || !diAplikasi()) return;
  const url = new URL(a.href);
  const milikReka =
    url.origin === location.origin ||
    url.hostname === "reka-invitation.vercel.app";
  if (!milikReka || !UMUM.test(url.pathname)) return;
  e.preventDefault();
  const tujuan = alamatBrowser(url.href, navigator.userAgent);
  if (tujuan) location.href = tujuan;
  else window.open(url.href, "_blank", "noopener");
}
