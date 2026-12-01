import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata = {
  metadataBase: new URL("https://telecloud.netbus.online"),
  title: {
    default: "TeleCloud — Free & Open Source Google Drive Cloud Storage & CDN",
    template: "%s | TeleCloud",
  },
  description:
    "TeleCloud is a free and open source cloud storage, media CDN, and Cloudinary alternative powered by Google Drive. Upload, transform, and share photos, videos, and PDFs.",
  keywords: [
    "TeleCloud",
    "Google Drive Cloud Storage",
    "Open Source Cloudinary Alternative",
    "Free Media CDN",
    "Google Drive API File Manager",
    "Image Transformation CDN",
  ],
  alternates: {
    canonical: "https://telecloud.netbus.online",
  },
  openGraph: {
    title: "TeleCloud — Open Source Google Drive Cloud Storage & Media CDN",
    description:
      "Seamless, secure, and scalable file management & image CDN powered by Google Drive.",
    url: "https://telecloud.netbus.online",
    siteName: "TeleCloud",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TeleCloud — Open Source Google Drive Cloud Storage",
    description:
      "Upload, transform, and share photos, videos, and PDFs powered by Google Drive.",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "9Ztxf6MXoVwdkRWhsvhuwm0VeJ2-hY9ACvHswN-ZUcE",
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
