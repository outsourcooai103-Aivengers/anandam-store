import type { Metadata } from "next";
import { storeConfig } from "@/config/store.config";
import "./globals.css";

export const metadata: Metadata = {
  title: storeConfig.brand.seoTitle,
  description: storeConfig.brand.seoDescription,
  icons: {
    icon: [
      { url: storeConfig.brand.iconPath, type: "image/png" },
      { url: storeConfig.brand.logoPath },
    ],
    shortcut: storeConfig.brand.iconPath,
    apple: storeConfig.brand.iconPath,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col bg-[#FDFBF7] text-[#241416] selection:bg-[#722F37] selection:text-white">
        {children}
      </body>
    </html>
  );
}
