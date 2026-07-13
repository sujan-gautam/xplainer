import type { Metadata } from "next";
import { Geist, Geist_Mono, Caveat } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Shree AI (श्री) — Premium AI Explainer",
  description:
    "Type any topic and watch a premium whiteboard animation explain it.",
  keywords: [
    "whiteboard",
    "explainer",
    "AI explainer",
    "Mermaid",
    "TTS",
    "visual learning",
    "Next.js",
  ],
  authors: [{ name: "Z.ai Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Shree AI (श्री)",
    description: "Premium AI Explainer.",
    url: "https://shree.ai",
    siteName: "Shree AI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shree AI (श्री)",
    description: "Premium AI Explainer.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <Providers>
          {children}
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
