import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CompareFloatingBar } from "@/components/products/CompareFloatingBar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-chalk">
      <Navbar />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
      <Suspense fallback={null}>
        <CompareFloatingBar />
      </Suspense>
    </div>
  );
}