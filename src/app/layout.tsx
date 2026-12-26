import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Header } from "@/components/header";


export const metadata: Metadata = {
  title: "Curbside — HOA Violation Management",
  description: "Inspections, notices, fines and compliance for Willow Creek Commons HOA.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&display=swap" />
      </head>
      <body className="min-h-full flex flex-col bg-white text-[#17231D]">
        <StoreProvider>
          <Header />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
