import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fantezi Lig Optimizör",
  description: "Fantezi lig kadro optimizasyonu",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
