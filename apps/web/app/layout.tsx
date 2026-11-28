import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Varsha — India Rainfall Cold Map & Explainable Rainwater Harvesting Platform",
  description:
    "Explore India's taluka-level rainfall cold map with cited hydrology and design standards-compliant rainwater harvesting systems (BIS IS 15797, KSCST, CGWB, BWSSB, UDCPR).",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0ea5e9",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
