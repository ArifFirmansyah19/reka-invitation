// Selama masih uji coba, web disembunyikan dari Google. Begitu SITUS_URL diisi
// dengan domain asli, halaman umumnya boleh muncul di pencarian.
export default function robots() {
  const resmi = process.env.SITUS_URL?.startsWith("https://");
  return {
    rules: resmi
      ? {
          userAgent: "*",
          allow: "/",
          disallow: [
            "/admin",
            "/user",
            "/demo",
            "/lihat",
            "/coba/layar",
            "/booth",
            "/b/",
            "/g/",
            "/qr",
          ],
        }
      : { userAgent: "*", disallow: "/" },
  };
}
