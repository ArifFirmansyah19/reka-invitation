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
