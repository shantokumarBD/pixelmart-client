"use client";

import { FileText } from "lucide-react";
import type { CategoryItem } from "@/lib/api/catalog";

interface ProductBasicsSectionProps {
  categories: CategoryItem[];
  title: string;
  onTitleChange: (value: string) => void;
  categoryId: string;
  onCategoryChange: (value: string) => void;
  shortDescription: string;
  onShortDescriptionChange: (value: string) => void;
  fullDescription: string;
  onFullDescriptionChange: (value: string) => void;
}

export function ProductBasicsSection({
  categories,
  title,
  onTitleChange,
  categoryId,
  onCategoryChange,
  shortDescription,
  onShortDescriptionChange,
  fullDescription,
  onFullDescriptionChange,
}: ProductBasicsSectionProps) {
  return (
    <section className="bg-snow border border-fog rounded-card p-6 shadow-[0_4px_20px_-8px_rgba(11,18,32,0.06)] flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-fog pb-4">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-lilac text-midnight inline-flex items-center justify-center shrink-0">
            <FileText size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-h4 text-midnight">1. Basics</h3>
            <span className="text-xs text-slate">
              Core title, active category, and storefront copy
            </span>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-chalk text-slate text-xs">
          Required
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="product-title"
          className="text-xs font-semibold text-midnight"
        >
          Product Name <span className="text-error">*</span>
        </label>
        <input
          id="product-title"
          type="text"
          required
          minLength={3}
          maxLength={120}
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="e.g., Dhaka UI Kit — SaaS & Fintech"
          className="w-full h-11 px-3.5 rounded-input bg-snow border border-fog text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="product-category"
          className="text-xs font-semibold text-midnight"
        >
          Category <span className="text-error">*</span>
        </label>
        <select
          id="product-category"
          required
          value={categoryId}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full h-11 px-3.5 rounded-input bg-snow border border-fog text-sm text-midnight focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
        >
          <option value="">Select an active category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="short-desc"
            className="text-xs font-semibold text-midnight"
          >
            Short Description <span className="text-error">*</span>
          </label>
          <span className="text-xs text-slate tabular-nums">
            {shortDescription.length} / 240
          </span>
        </div>
        <input
          id="short-desc"
          type="text"
          required
          minLength={10}
          maxLength={240}
          value={shortDescription}
          onChange={(e) => onShortDescriptionChange(e.target.value)}
          placeholder="One-sentence pitch shown on product cards"
          className="w-full h-11 px-3.5 rounded-input bg-snow border border-fog text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="full-desc"
          className="text-xs font-semibold text-midnight"
        >
          Full Description <span className="text-error">*</span>
        </label>
        <textarea
          id="full-desc"
          rows={5}
          required
          minLength={20}
          maxLength={5000}
          value={fullDescription}
          onChange={(e) => onFullDescriptionChange(e.target.value)}
          placeholder="Describe what is included, compatibility, and license terms..."
          className="w-full p-3.5 rounded-input bg-snow border border-fog text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris leading-relaxed"
        />
      </div>
    </section>
  );
}