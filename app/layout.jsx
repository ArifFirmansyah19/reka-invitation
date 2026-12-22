import { jakarta } from "@/lib/font";
import "./globals.css";

export const metadata = {
  title: "Reka Invitation, undangan digital sesuai seleramu",
  description:
    "Undangan pernikahan digital bertema floral, adat, minimalis, sampai komik. Coba semua temanya dengan nama dan fotomu, gratis.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} motion-safe:scroll-smooth`}
    >
      <body className="min-h-screen bg-white font-sans text-tinta antialiased">
        {children}
      </body>
    </html>
  );
}
