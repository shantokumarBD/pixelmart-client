"use client";

import { useState, type KeyboardEvent } from "react";
import { Tag, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ProductPricingTagsSectionProps {
  priceBdt: string;
  onPriceBdtChange: (value: string) => void;
  discountBdt: string;
  onDiscountBdtChange: (value: string) => void;
  discountPercent: number;
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
}

export function ProductPricingTagsSection({
  priceBdt,
  onPriceBdtChange,
  discountBdt,
  onDiscountBdtChange,
  discountPercent,
  tags,
  onAddTag,
  onRemoveTag,
}: ProductPricingTagsSectionProps) {
  const [tagDraft, setTagDraft] = useState("");

  function commitDraft() {
    const cleaned = tagDraft.trim().toLowerCase().replace(/,+$/, "");
    if (!cleaned) return;
    onAddTag(cleaned);
    setTagDraft("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitDraft();
    }
  }

  return (
    <>
      {/* 4. Pricing */}
      <Card className="p-6 gap-5">
        <div className="flex items-center justify-between gap-3 border-b border-fog pb-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-butter text-midnight inline-flex items-center justify-center shrink-0">
              <Wallet size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-heading text-h4 text-midnight">4. Pricing</h3>
              <span className="text-xs text-slate">
                BDT pricing with optional promotional discount
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-chalk text-slate text-xs">
            BDT (৳)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="regular-price" className="text-xs font-semibold">
              Regular Price <span className="text-error">*</span>
            </Label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-sm font-bold text-slate pointer-events-none">
                ৳
              </span>
              <Input
                id="regular-price"
                type="number"
                min={100}
                required
                value={priceBdt}
                onChange={(e) => onPriceBdtChange(e.target.value)}
                className="h-11 pl-8 font-semibold tabular-nums"
              />
            </div>
            <span className="text-xs text-slate">Minimum ৳100</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="discount-price" className="text-xs font-semibold">
                Discount Price (optional)
              </Label>
              {discountPercent > 0 ? (
                <span className="px-2 py-0.5 rounded-full bg-volt text-midnight text-xs font-semibold tabular-nums">
                  -{discountPercent}% OFF
                </span>
              ) : null}
            </div>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-sm font-bold text-slate pointer-events-none">
                ৳
              </span>
              <Input
                id="discount-price"
                type="number"
                min={100}
                value={discountBdt}
                onChange={(e) => onDiscountBdtChange(e.target.value)}
                placeholder="Optional"
                className="h-11 pl-8 font-semibold tabular-nums"
              />
            </div>
            <span className="text-xs text-slate">
              Must be lower than the regular price
            </span>
          </div>
        </div>
      </Card>

      {/* 5. Tags */}
      <Card className="p-6 gap-4">
        <div className="flex items-center justify-between gap-3 border-b border-fog pb-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-peach text-midnight inline-flex items-center justify-center shrink-0">
              <Tag size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-heading text-h4 text-midnight">5. Tags</h3>
              <span className="text-xs text-slate">
                Keywords that help buyers find your asset
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-chalk text-slate text-xs">
            1–10 tags
          </span>
        </div>

        <div className="w-full min-h-[48px] p-2 rounded-input bg-snow border border-fog focus-within:border-iris focus-within:ring-2 focus-within:ring-iris flex flex-wrap items-center gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 h-8 pl-3 pr-1.5 rounded-full bg-chalk border border-fog text-xs font-semibold text-midnight"
            >
              <span>{tag}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove tag ${tag}`}
                onClick={() => onRemoveTag(tag)}
                className="size-5 text-slate hover:text-midnight hover:bg-transparent"
              >
                <X size={13} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </span>
          ))}
          <Input
            type="text"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={commitDraft}
            placeholder="Type a tag and press Enter..."
            className="flex-1 min-w-[160px] h-8 px-2 border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
      </Card>
    </>
  );
}