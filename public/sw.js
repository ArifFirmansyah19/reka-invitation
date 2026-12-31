// Hanya menampilkan halaman "tidak ada internet". Halaman lain sengaja tidak
// disimpan di HP, supaya data pelanggan tidak tertinggal dan isinya selalu baru.
const SIMPANAN = "reka-1";
const LURING = "/luring.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SIMPANAN).then((c) => c.add(LURING)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((semua) =>
        Promise.all(
          semua.filter((k) => k !== SIMPANAN).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => caches.match(LURING)));
});

// Notifikasi untuk admin dan pelanggan. Isinya dikirim fungsi "notif" di Supabase.
self.addEventListener("push", (e) => {
  let n = {};
  try {
    n = e.data.json();
  } catch {
    // Isinya tidak terbaca, tetap diberi tahu
  }
  e.waitUntil(
    Promise.all([
      self.registration.showNotification(n.judul ?? "Ada kabar baru di Reka", {
        body: n.isi ?? "Buka untuk melihatnya.",
        icon: "/ikon/192.png",
        badge: "/ikon/lonceng-96.png",
        tag: `reka-${n.id ?? "kabar"}`,
        lang: "id",
        vibrate: [120, 60, 120],
        timestamp: Date.now(),
        data: { tautan: n.tautan },
      }),
      // Angka di ikon dihapus dari halaman notifikasi admin, jadi hanya untuk admin
      String(n.tautan).startsWith("/admin") &&
        self.navigator.setAppBadge?.()?.catch(() => {}),
      // Halaman yang sedang terbuka ikut diperbarui
      self.clients
        .matchAll({ type: "window" })
        .then((semua) => semua.forEach((c) => c.postMessage("reka-notif"))),
    ]),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  // Hanya halaman admin dan pelanggan di website ini
  const url = new URL(
    e.notification.data?.tautan ?? "/admin/notifikasi",
    self.location.origin,
  );
  const sah =
    url.origin === self.location.origin &&
    /^\/(admin|user)(\/|$)/.test(url.pathname);
  const tujuan = sah ? url.href : `${self.location.origin}/user`;
  const bagian = `/${new URL(tujuan).pathname.split("/")[1]}`;
  e.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (semua) => {
        const layar = semua.find((c) =>
          new URL(c.url).pathname.startsWith(bagian),
        );
        if (!layar) return self.clients.openWindow(tujuan);
        await layar.focus().catch(() => {});
        return layar
          .navigate(tujuan)
          .catch(() => self.clients.openWindow(tujuan));
      }),
  );
});
