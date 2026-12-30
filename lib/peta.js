// Link Google Maps yang ditempel pengantin. Selain alamat Google hasilnya
// kosong, karena tombolnya ditekan tamu.
export function petaAman(nilai) {
  if (typeof nilai !== "string" || !nilai.trim()) return "";
  let url;
  try {
    url = new URL(nilai.trim().slice(0, 600));
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.username || url.port) return "";
  const { hostname: h, pathname: p } = url;
  const google = /^(www\.)?google\.(com|co\.id|[a-z]{2,3}|co\.[a-z]{2})$/;
  const cocok =
    h === "maps.app.goo.gl" ||
    (h === "goo.gl" && p.startsWith("/maps")) ||
    (h === "share.google" && p.length > 1) ||
    /^maps\.google\.(com|co\.id)$/.test(h) ||
    (google.test(h) && p.startsWith("/maps"));
  return cocok ? url.href : "";
}
