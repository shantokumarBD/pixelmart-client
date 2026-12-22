import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach the PixelMart team for buyer support, Stripe order inquiries, and creator applications.",
};

const FAQS = [
  {
    q: "How long do signed download links stay valid?",
    a: "Each generated download link stays valid for 2 minutes. You can generate a fresh link anytime from My Purchases.",
  },
  {
    q: "How does creator revenue sharing work?",
    a: "Sellers receive 90% net earnings on verified paid orders while PixelMart keeps a flat 10% platform fee.",
  },
  {
    q: "Can a seller buy other digital products?",
    a: "Sellers keep access to previously purchased downloads in My Purchases, while new marketplace checkouts require a Buyer account.",
  },
] as const;

export default function ContactPage() {
  return (
    <main className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-10 pb-20 flex flex-col gap-10">
      <section className="flex flex-col gap-3 max-w-2xl">
        <span className="inline-flex items-center gap-2 self-start h-7 px-3 rounded-full bg-sky border border-fog text-xs font-semibold text-midnight">
          <Mail size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>Support</span>
        </span>
        <h1 className="font-heading text-3xl sm:text-h1 text-midnight">
          Questions? We reply within a day
        </h1>
        <p className="text-base text-slate leading-relaxed">
          Need help with a purchase, creator verification, or listing moderation? Send us a message anytime.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="lg:col-span-5 flex flex-col gap-4">
          <Card className="p-6 gap-4">
            <div className="flex items-center gap-2">
              <MessageSquare
                size={18}
                strokeWidth={1.75}
                className="text-iris"
                aria-hidden="true"
              />
              <h2 className="font-heading text-h4 text-midnight">
                Common questions, answered
              </h2>
            </div>

            <div className="flex flex-col divide-y divide-fog">
              {FAQS.map((item) => (
                <div key={item.q} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-1">
                  <h3 className="text-sm font-semibold text-midnight">
                    {item.q}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </main>
  );
}