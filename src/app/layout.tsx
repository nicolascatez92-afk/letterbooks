import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Lora } from "next/font/google";
import { Header } from "@/components/layout/header";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Providers } from "@/components/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Letterbooks — Track books you've read",
  description:
    "Letterbooks is a social platform for book lovers. Rate, review, and discover your next great read.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${lora.variable} font-sans antialiased`}
      >
        <Providers>
          <TooltipProvider>
            <Header />
            <main className="mx-auto min-h-[calc(100vh-3.5rem)] max-w-6xl px-4">
              {children}
            </main>
          </TooltipProvider>
        </Providers>
      </body>
    </html>
  );
}
