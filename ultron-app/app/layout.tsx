import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/app/components/Nav";
import { Toaster } from "@/components/ui/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ultron",
  description: "Historical manuscripts analysis and transcription tool.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background">
        <Nav />
        <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col gap-8 px-5 py-7 sm:px-8 sm:py-9 lg:px-12 xl:px-16">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
