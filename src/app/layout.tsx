import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Script from "next/script";
import Footer from "./components/Footer";
import Header from "./components/Header";

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Shortest Path Consulting",
  description:
    "We find what slows your company down, fix the process, then build the automations and AI pipelines to remove it.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics Script */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=G-G7KZMBXJ3M`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-G7KZMBXJ3M');
          `}
        </Script>
      </head>
      <body className={geistSans.variable}>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
