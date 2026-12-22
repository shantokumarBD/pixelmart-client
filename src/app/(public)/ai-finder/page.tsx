import type { Metadata } from "next";
import { AiFinderView } from "@/components/ai/AiFinderView";

export const metadata: Metadata = {
  title: "AI Product Finder",
  description:
    "Describe your project or budget in BDT and get tailored digital asset recommendations on PixelMart.",
};

export default function AiFinderPage() {
  return <AiFinderView />;
}