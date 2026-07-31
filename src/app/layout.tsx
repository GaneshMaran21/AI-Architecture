import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans, JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { PresentationControls } from "@/components/presentation/PresentationControls";
import "./globals.css";

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const body = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Enterprise AI Architectures | Interactive Showcase",
  description:
    "Premium interactive demo of MCP, RAG, Text-to-SQL, and Hybrid Enterprise AI architectures for ERP copilots.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} antialiased bg-atmosphere`}
      >
        <Navbar />
        <main>{children}</main>
        <PresentationControls />
      </body>
    </html>
  );
}
