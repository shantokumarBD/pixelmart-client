"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Compass,
  Loader2,
  RefreshCw,
  SearchX,
  Sparkles,
} from "lucide-react";
import {
  recommendProductsAction,
  type AiRecommendResponse,
} from "@/actions/ai";
import { ProductCard } from "@/components/products/ProductCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/domain";

const EXAMPLE_PROMPTS = [
  "SaaS admin dashboard UI kit in Figma",
  "Modern agency landing page template under 1500",
  "Next.js starter boilerplate with auth",
  "Minimal icon pack or vector illustrations",
] as const;

export function AiFinderView() {
  const [prompt, setPrompt] = useState("");
  const [assetType, setAssetType] = useState("ALL");
  const [budget, setBudget] = useState("ANY");
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState<AiRecommendResponse | null>(null);

  async function runSearch(customPrompt?: string) {
    const baseText = (customPrompt ?? prompt).trim();

    if (baseText.length < 3) {
      setValidationError(
        "Please describe what you need using at least 3 characters."
      );
      setServerError("");
      return;
    }

    const parts = [baseText];
    if (assetType !== "ALL") parts.push(assetType);
    if (budget !== "ANY") parts.push(`under ${budget} BDT`);
    const combinedQuery = parts.join(" ");

    setValidationError("");
    setServerError("");
    setIsLoading(true);

    const response = await recommendProductsAction(combinedQuery);
    setIsLoading(false);

    if (!response.success) {
      if (response.isValidation) {
        setValidationError(response.message);
      } else {
        setServerError(response.message);
      }
      return;
    }

    setResult(response.data);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    runSearch();
  }

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-20 flex flex-col gap-10">
      {/* Header + Prompt Card (P35) */}
      <section className="flex flex-col items-center text-center gap-6">
        <div className="flex flex-col items-center gap-3 max-w-2xl">
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
            <span className="font-heading text-eyebrow uppercase text-slate">
              AI Product Finder
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-h1 text-midnight leading-tight">
            Tell us what you need, we will find the asset
          </h1>
          <p className="text-sm sm:text-base text-slate max-w-xl leading-relaxed">
            Describe your project, stack, design style, or budget in plain words to get matched digital products in ৳ BDT.
          </p>
        </div>

        <Card className="w-full max-w-[760px] p-5 text-left gap-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label htmlFor="ai-finder-prompt" className="sr-only">
              Describe the digital product you need
            </label>
            <textarea
              id="ai-finder-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (validationError) setValidationError("");
              }}
              placeholder="A clean landing page template or SaaS dashboard UI kit under ৳1,500..."
              className={`w-full rounded-input bg-chalk border p-4 text-sm sm:text-base text-midnight placeholder:text-slate resize-none focus:outline-none focus:ring-2 ${
                validationError
                  ? "border-error focus:ring-error/30"
                  : "border-fog focus:border-iris focus:ring-iris/30"
              }`}
            />

            {validationError ? (
              <p className="text-xs font-medium text-error flex items-center gap-1.5">
                <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
                <span>{validationError}</span>
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Asset type"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className="h-10 pl-3.5 pr-8 rounded-full bg-chalk border border-fog text-xs sm:text-sm font-semibold text-midnight focus:outline-none focus:ring-2 focus:ring-iris"
                >
                  <option value="ALL">All asset types</option>
                  <option value="UI Kits">UI Kits</option>
                  <option value="Website Templates">Website Templates</option>
                  <option value="Source-Code Packages">Source Code</option>
                  <option value="Graphics">Graphics</option>
                  <option value="Illustrations">Illustrations</option>
                  <option value="E-Books">E-Books</option>
                </select>

                <select
                  aria-label="Budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="h-10 pl-3.5 pr-8 rounded-full bg-chalk border border-fog text-xs sm:text-sm font-semibold text-midnight tabular-nums focus:outline-none focus:ring-2 focus:ring-iris"
                >
                  <option value="ANY">Any budget</option>
                  <option value="1000">Under ৳1,000</option>
                  <option value="2000">Under ৳2,000</option>
                  <option value="5000">Under ৳5,000</option>
                </select>
              </div>

              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2
                      size={16}
                      strokeWidth={2}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Finding...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} strokeWidth={2} aria-hidden="true" />
                    <span>Find Products</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>

        {/* Example Prompt Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-[760px]">
          {EXAMPLE_PROMPTS.map((example) => (
            <button
              key={example}
              type="button"
              disabled={isLoading}
              onClick={() => {
                setPrompt(example);
                runSearch(example);
              }}
              className="h-8 px-3.5 rounded-full bg-snow border border-fog text-xs font-medium text-midnight hover:border-midnight transition-colors cursor-pointer"
            >
              {example}
            </button>
          ))}
        </div>
      </section>

      {/* Loading Skeleton */}
      {isLoading ? (
        <section
          aria-label="Searching catalog"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse"
        >
          <div className="h-72 rounded-card bg-snow border border-fog" />
          <div className="h-72 rounded-card bg-snow border border-fog" />
          <div className="h-72 rounded-card bg-snow border border-fog" />
        </section>
      ) : null}

      {/* Error State */}
      {!isLoading && serverError ? (
        <Card className="p-8 items-center text-center gap-3 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-error-tint text-error inline-flex items-center justify-center">
            <AlertCircle size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="font-heading text-h4 text-midnight">
            Something went wrong
          </h2>
          <p className="text-sm text-slate">{serverError}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => runSearch()}>
            <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Try again</span>
          </Button>
        </Card>
      ) : null}

      {/* No Match State */}
      {!isLoading && !serverError && result && result.recommendations.length === 0 ? (
        <Card className="p-8 items-center text-center gap-3 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-butter text-midnight inline-flex items-center justify-center">
            <SearchX size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h2 className="font-heading text-h4 text-midnight">
            No matching products found
          </h2>
          <p className="text-sm text-slate">
            Try broader keywords or remove your BDT budget filter to see all approved assets.
          </p>
          <Link
            href={ROUTES.explore}
            className={buttonVariants({ variant: "default", size: "sm" })}
          >
            <Compass size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Browse Explore Products</span>
          </Link>
        </Card>
      ) : null}

      {/* Results Grid */}
      {!isLoading && !serverError && result && result.recommendations.length > 0 ? (
        <section aria-label="Recommended products" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-h3 text-midnight">
              Recommended for you ({result.recommendations.length})
            </h2>
            <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-mint border border-fog text-xs font-semibold text-midnight">
              <Sparkles size={13} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {result.source === "gemini"
                  ? "Powered by Gemini AI"
                  : "Smart keyword match"}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {result.recommendations.map((item) => (
              <div key={item.product._id} className="flex flex-col gap-2">
                <ProductCard
                  product={{
                    ...item.product,
                    fullDescription: "",
                    previewUrls: [],
                    fileSizeBytes: 0,
                  }}
                />
                <p className="px-3 py-2 rounded-input bg-lilac/60 border border-fog text-xs text-midnight leading-relaxed">
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}