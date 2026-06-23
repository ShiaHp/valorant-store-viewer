import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VALORANT Store Viewer",
  description:
    "View your VALORANT daily store and featured bundles, and get alerted when a favorited skin shows up in shop.",
};

export default function RootLayout({ children }: { readonly children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
