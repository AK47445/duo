import type { Metadata } from "next";
import { Geist, Geist_Mono, Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import AuthProvider from "@/components/auth/AuthProvider";
import ConsultantProvider from "@/components/consultant/ConsultantProvider";
import ConsultantWidget from "@/components/consultant/ConsultantWidget";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const body = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RiskLens AI — Cyber Risk Management",
  description: "Cybersecurity risk assessment dashboard by Manvir Saini and Ayan Khan (demo data).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${body.variable} antialiased`}
    >
      <body className="min-h-screen">
        <AuthProvider>
          <ConsultantProvider>
            {children}
            <ConsultantWidget />
          </ConsultantProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
