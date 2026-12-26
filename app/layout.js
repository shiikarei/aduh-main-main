import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import OfflineBanner from "@/components/OfflineBanner";
import BottomNav from "@/components/BottomNav";
import Navbar from "@/components/Navbar";
import RegisterSW from "@/components/RegisterSW";
import MotionProvider from "@/components/MotionProvider";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Samasta AI",
  description: "Orkestrasi desa wisata untuk perjalanan yang lebih bermakna.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B5560",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={sans.variable}
      style={{ "--font-serif": "var(--font-sans)" }}
    >
      <body className="soft-mesh font-sans text-ink antialiased">
        <MotionProvider>
          <RegisterSW />
          <Navbar />
          <BottomNav />
          <OfflineBanner />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}