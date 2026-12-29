import type { Metadata } from "next";
import Script from "next/script";
import "../indura-site.css";

const description =
  "Save for care, pay verified healthcare providers and sponsor treatment across Nigeria with Indura Health.";

export const metadata: Metadata = {
  title: {
    default: "Healthcare within reach · Indura Health",
    template: "%s",
  },
  description,
  icons: "/assets/indura-mark.jpg",
  openGraph: {
    title: "Healthcare within reach · Indura Health",
    description,
    siteName: "Indura Health",
  },
};

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {children}
      <Script src="/design/fusion.js" strategy="afterInteractive" />
    </>
  );
}
