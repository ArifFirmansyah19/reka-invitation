import { jakarta } from "@/lib/font";
import "./globals.css";

export const metadata = {
  title: "Reka Invitation, undangan digital sesuai seleramu",
  description:
    "Undangan pernikahan digital bertema floral, adat, minimalis, sampai komik. Coba semua temanya dengan nama dan fotomu, gratis.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Reka", statusBarStyle: "default" },
};

export const viewport = { themeColor: "#B80F3A" };

// Tawaran pasang dari browser ditahan, supaya tidak muncul sendiri di undangan
// yang dibuka tamu. Tombolnya ada di halaman /aplikasi.
const APLIKASI = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.rekaPasang=e;dispatchEvent(new Event("reka-pasang"))});if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} motion-safe:scroll-smooth`}
    >
      <body className="min-h-screen bg-white font-sans text-tinta antialiased">
        <script dangerouslySetInnerHTML={{ __html: APLIKASI }} />
        {children}
      </body>
    </html>
  );
}
