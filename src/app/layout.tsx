import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Instagram Caption Generator",
  description: "Generate engaging Instagram captions powered by AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
