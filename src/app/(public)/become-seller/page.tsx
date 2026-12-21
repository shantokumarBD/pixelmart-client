import { Suspense } from "react";
import { BarChart3, Coins, Package } from "lucide-react";
import { fetchMySellerApplication } from "@/actions/sellerApplication";
import { SellerApplicationPanel } from "@/components/seller/SellerApplicationPanel";

const BENEFITS = [
  {
    icon: Package,
    title: "Publish digital products",
    desc: "Upload UI kits, website templates, source code, illustrations, or e-books with instant file delivery.",
  },
  {
    icon: Coins,
    title: "Keep 90% of each sale",
    desc: "A transparent 10% platform fee covers hosting and payments—no monthly fees or hidden deductions.",
  },
  {
    icon: BarChart3,
    title: "Clear sales and earnings reports",
    desc: "Track orders, net BDT earnings, and top-performing releases in real time.",
  },
] as const;

const STEPS = [
  {
    num: 1,
    badgeClass: "bg-volt text-on-volt",
    title: "Apply",
    desc: "Share your store name, what you build, and an optional portfolio link.",
  },
  {
    num: 2,
    badgeClass: "bg-iris text-on-iris",
    title: "Admin review",
    desc: "Our curation team reviews your application within 24 to 48 hours.",
  },
  {
    num: 3,
    badgeClass: "bg-snow/15 border border-snow/25 text-snow",
    title: "Start selling",
    desc: "Unlock your seller dashboard, upload your first release, and earn in ৳ BDT.",
  },
] as const;

async function ApplicationLoader() {
  const data = await fetchMySellerApplication();
  return <SellerApplicationPanel initialData={data} />;
}

export default function BecomeSellerPage() {
  return (
    <main className="w-full px-4 sm:px-6 pt-6 pb-16">
      <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Persuasive Midnight Panel */}
        <section
          aria-label="Creator benefits and approval timeline"
          className="lg:col-span-6 bg-midnight text-snow p-7 sm:p-10 rounded-[32px] flex flex-col gap-8 shadow-[0_12px_32px_-12px_rgba(11,18,32,0.16)]"
        >
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
              <span className="font-eyebrow text-eyebrow uppercase text-volt">
                For creators
              </span>
            </div>
            <h1 className="font-h2 sm:font-h1 text-h2 sm:text-h1 text-snow">
              Sell what you make. Keep 90%.
            </h1>
            <p className="font-body text-body-sm sm:text-body text-fog">
              Turn your Figma kits, templates, source code, and digital craft into income across Bangladesh and beyond.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-input bg-snow/10 border border-snow/15 flex items-center justify-center shrink-0">
                    <Icon size={20} strokeWidth={1.75} className="text-volt" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-h4 text-h4 text-snow">{item.title}</h2>
                    <p className="font-body text-body-sm text-fog">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-snow/15" />

          <div className="flex flex-col gap-4">
            <h2 className="font-h4 text-h4 text-snow">How approval works</h2>
            <ol className="flex flex-col gap-4">
              {STEPS.map((step) => (
                <li key={step.num} className="flex items-start gap-4">
                  <span
                    className={`w-8 h-8 rounded-input font-label text-label-md inline-flex items-center justify-center tabular-nums shrink-0 ${step.badgeClass}`}
                  >
                    {step.num}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-h4 text-h4 text-snow">{step.title}</span>
                    <p className="font-body text-body-sm text-fog">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Right Column: Sticky State-Aware Application Panel */}
        <section
          aria-label="Seller application form"
          className="lg:col-span-6 lg:sticky lg:top-24"
        >
          <Suspense
            fallback={
              <div className="h-96 rounded-card bg-snow border border-fog animate-pulse" />
            }
          >
            <ApplicationLoader />
          </Suspense>
        </section>
      </div>
    </main>
  );
}