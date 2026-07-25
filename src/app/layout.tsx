import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "PrepAI — AI Interview Preparation Platform",
  description:
    "Practice technical interviews with AI-generated questions, instant evaluation, and resume feedback.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f7f4ec] text-[#1b1a17]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
