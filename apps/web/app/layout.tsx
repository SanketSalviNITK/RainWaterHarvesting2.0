import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim();

export const metadata: Metadata = {
  title: "Megh Map — India Rainfall Cold Map & Explainable Rainwater Harvesting Platform",
  description:
    "Explore India's taluka-level rainfall cold map with cited hydrology, design standards-compliant RWH systems (BIS IS 15797, KSCST, CGWB, BWSSB, UDCPR), and access RWH consultancy via onlysanket.in.",
  manifest: `${basePath}/manifest.webmanifest`,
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
