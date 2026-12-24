import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AiChatbotWidget } from "@/components/ai-chat/AiChatbotWidget";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartProvider } from "@/components/cart/CartProvider";
import { MotionRoot } from "@/components/shared/MotionPrimitives";
import { ToastProvider } from "@/components/shared/ToastProvider";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { clientEnv } from "@/lib/env";

const sora = Sora({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-sora",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.NEXT_PUBLIC_APP_URL),
  title: {
    default: "PixelMart — Digital Product Marketplace",
    template: "%s | PixelMart",
  },
  description:
    "Discover, purchase, and securely download UI kits, website templates, source code, illustrations, and digital craft.",
  openGraph: {
    type: "website",
    siteName: "PixelMart",
    title: "PixelMart — Digital Product Marketplace",
    description:
      "Discover, purchase, and securely download UI kits, website templates, source code, illustrations, and digital craft.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PixelMart — Digital Product Marketplace",
    description:
      "Discover, purchase, and securely download digital creative assets.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="bg-chalk text-midnight font-body antialiased selection:bg-volt selection:text-midnight">
        <MotionRoot>
          <ToastProvider>
            <CartProvider>
              <WishlistProvider>
                {children}
                <CartDrawer />
                <Suspense fallback={null}>
                  <AiChatbotWidget />
                </Suspense>
              </WishlistProvider>
            </CartProvider>
          </ToastProvider>
        </MotionRoot>
      </body>
    </html>
  );
}