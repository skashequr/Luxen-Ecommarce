import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ThemeInitializer } from "@/components/theme-initializer";
import { Toaster } from "@/components/ui/toaster";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SessionProvider } from "next-auth/react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Luxen — Premium Lifestyle & Fashion",
    template: "%s | Luxen",
  },
  description:
    "Discover premium watches, wallets, bags, perfumes, and fashion accessories at Luxen. Bangladesh's finest luxury lifestyle brand with authentic products and fast delivery.",
  keywords: [
    "luxury watches Bangladesh",
    "premium wallets BD",
    "fashion accessories Dhaka",
    "luxury brand Bangladesh",
    "Luxen",
    "online shopping BD",
  ],
  authors: [{ name: "Luxen" }],
  creator: "Luxen",
  publisher: "Luxen Bangladesh",
  metadataBase: new URL("https://luxen.com.bd"),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://luxen.com.bd",
    siteName: "Luxen",
    title: "Luxen — Premium Lifestyle & Fashion",
    description: "Bangladesh's finest luxury lifestyle & fashion brand. Premium quality, genuine products, fast delivery.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Luxen Premium Brand" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Luxen — Premium Lifestyle & Fashion",
    description: "Bangladesh's finest luxury lifestyle & fashion brand.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large" },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F5F0" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1628" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-ivory dark:bg-navy text-navy dark:text-ivory antialiased">
        <ThemeInitializer />
        <SessionProvider>{children}</SessionProvider>
        <CartDrawer />
        <Toaster />
      </body>
    </html>
  );
}
