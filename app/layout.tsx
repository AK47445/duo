import type { Metadata } from "next";
import { Geist, Geist_Mono, Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import AuthProvider from "@/components/auth/AuthProvider";
import ConsultantProvider from "@/components/consultant/ConsultantProvider";
import ConsultantWidget from "@/components/consultant/ConsultantWidget";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

// Runs before first paint so the saved theme never flashes the wrong colors.
const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light")}catch(e){document.documentElement.setAttribute("data-theme","light")}`;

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

const description =
  "See where a business is exposed to cyber attacks, what it could cost each year, and which fixes are worth the money. Built by Manvir Saini and Ayan Khan.";

export const metadata: Metadata = {
  // Link previews point at the public address, ayank.org/breachmeter
  metadataBase: new URL("https://ayank.org"),
  title: "Breachmeter — Cyber Risk Management",
  description,
  openGraph: { title: "Breachmeter", description, type: "website" },
  twitter: { card: "summary_large_image", title: "Breachmeter", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${body.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen">
        <AuthProvider>
          <ConsultantProvider>
            {children}
            <ConsultantWidget />
          </ConsultantProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
