import Script from "next/script";
import Footer from "../components/Footer";
import Header from "../components/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-G7KZMBXJ3M"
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
      <Header />
      {children}
      <Footer />
    </>
  );
}
