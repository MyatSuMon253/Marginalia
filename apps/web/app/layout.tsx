import type { Metadata } from "next";
import { Fraunces, Lora } from "next/font/google";
import "./globals.css";
import { Header } from "@/app/components/Header";
import { Footer } from "@/app/components/Footer";
import { Providers } from "./providers";
import { AuthIndicator } from "./components/AuthIndicator";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Marginalia — A Book Lover's Nook",
  description: "Thoughtful book reviews, summaries and discussions.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fraunces.variable} ${lora.variable}`}>
        <Providers>
          <Header />
          <main className="min-h-screen max-w-4xl mx-auto px-4 sm:px-6 py-8">
            {children}
          </main>
          <Footer />
          <AuthIndicator />
        </Providers>
      </body>
    </html>
  );
}
