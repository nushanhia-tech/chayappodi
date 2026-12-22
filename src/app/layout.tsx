import type { Metadata } from "next";
import { Poppins, Montserrat, Noto_Sans_Malayalam } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
});

const malayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-malayalam",
});

export const metadata: Metadata = {
  title: "Chayappodi Challenge 3.0 | Noorul Hidaya Donation Programme",
  description:
    "Noorul Hidaya Chayappodi Challenge 3.0 — Contribute 1 kg & 0.5 kg tea powder packets, pay via UPI or Pay Later, and track your order live.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${montserrat.variable} ${malayalam.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col hex-pattern text-[#2D3B14] selection:bg-[#E8B838]/35 selection:text-[#2D3B14]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
