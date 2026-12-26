"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Check, Loader2, Plus, Search } from "lucide-react";
import {
  searchCompareCandidatesAction,
  type CompareProduct,
} from "@/actions/wishlist";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatPaisa } from "@/lib/format";

interface CompareProductPickerProps {
  selectedIds: string[];
  onAddProduct: (productId: string) => void;
}

export function CompareProductPicker({
  selectedIds,
  onAddProduct,
}: CompareProductPickerProps) {
  const [searchText, setSearchText] = useState("");
  const [candidates, setCandidates] = useState<CompareProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const isFull = selectedIds.length >= 3;

  useEffect(() => {
    let active = true;
    searchCompareCandidatesAction("").then((items) => {
      if (active) {
        setCandidates(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSearching) return;
    setIsSearching(true);
    try {
      const items = await searchCompareCandidatesAction(searchText);
      setCandidates(items);
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <Card className="p-4 sm:p-5 bg-snow border-fog flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-sm font-bold text-midnight">
            Add products directly to comparison
          </h2>
          <p className="text-xs text-slate">
            {isFull
              ? "3 / 3 slots filled — remove an item below to compare another."
              : "Search by title, category, or tag and click + Add."}
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 w-full sm:w-80 min-w-0"
        >
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search templates, UI kits..."
            className="h-9 text-xs min-w-0 flex-1"
            aria-label="Search products to compare"
          />
          <Button
            type="submit"
            size="sm"
            variant="outline"
            disabled={isSearching}
            className="h-9 px-3 shrink-0"
          >
            {isSearching ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Search className="size-3.5" />
            )}
            <span>Search</span>
          </Button>
        </form>
      </div>

      {candidates.length === 0 ? (
        <p className="text-xs text-slate py-2">
          No matching approved products found. Try another search keyword.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {candidates.map((item) => {
            const isAdded = selectedIds.includes(item._id);
            const effectivePrice = item.discountPrice ?? item.price;

            return (
              <div
                key={item._id}
                className="flex items-center justify-between gap-2.5 rounded-input border border-fog bg-chalk/60 p-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-fog bg-snow">
                    <Image
                      src={item.thumbnailUrl}
                      alt={item.title}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-midnight truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-semibold text-slate tabular-nums">
                      {formatPaisa(effectivePrice)} · {item.fileType}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={isAdded ? "outline" : "default"}
                  disabled={isAdded || isFull}
                  onClick={() => onAddProduct(item._id)}
                  className="h-9 sm:h-7 px-3 sm:px-2.5 text-xs sm:text-[11px] shrink-0"
                >
                  {isAdded ? (
                    <>
                      <Check className="size-3 text-success" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="size-3" />
                      <span>Add</span>
                    </>
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}