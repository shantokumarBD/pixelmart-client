import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/shared/ToastProvider";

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
  title: "PixelMart — Digital Product Marketplace",
  description:
    "Discover, purchase, and securely download digital creative assets.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="bg-chalk text-midnight font-body antialiased selection:bg-volt selection:text-midnight">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}