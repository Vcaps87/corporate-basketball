import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shoot Your Shot Wednesday",
  description: "Private outreach tool for James Capper."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
