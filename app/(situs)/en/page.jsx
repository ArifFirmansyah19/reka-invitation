import HalamanDepan from "@/components/landing/HalamanDepan";

const JUDUL = "Reka Invitation, digital wedding invitations from Indonesia";
const KET =
  "Digital wedding invitations in floral, traditional Indonesian, minimalist, and comic styles. Try every theme with your own names and photos, free.";

export const metadata = {
  title: JUDUL,
  description: KET,
  alternates: { canonical: "/en", languages: { id: "/", en: "/en" } },
  openGraph: {
    type: "website",
    siteName: "Reka Invitation",
    locale: "en_US",
    title: JUDUL,
    description: KET,
    images: [{ url: "/pratinjau.jpg", width: 1200, height: 630 }],
  },
};

export default function HomePageInggris() {
  return <HalamanDepan en />;
}
