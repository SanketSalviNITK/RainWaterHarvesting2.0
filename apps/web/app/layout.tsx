import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Varsha — Rainwater Harvesting Platform for India",
  description:
    "Interactive 3D rainwater harvesting simulator, explainable design calculator, and local installer marketplace for India.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
