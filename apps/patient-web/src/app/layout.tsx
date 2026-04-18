import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Medi Treat",
  description: "Professional home-based recovery care website for requesting and managing post-surgery support.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
