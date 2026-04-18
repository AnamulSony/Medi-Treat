import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Medi Treat Admin",
  description: "Admin panel for user roles, request review, assignment, and service monitoring.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
