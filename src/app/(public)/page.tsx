import { Suspense } from "react";

import { fetchPublicCreatorsAction } from "@/actions/analytics";
import { fetchHomeReviewsAction } from "@/actions/reviews";
import { AiPortalSection } from "@/components/home/AiPortalSection";
import { CategoriesBentoSection } from "@/components/home/CategoriesBentoSection";
import { CreatorDealsSection } from "@/components/home/CreatorDealsSection";
import { FeaturedCreatorsSection } from "@/components/home/FeaturedCreatorsSection";
import { FeaturedProductsSection } from "@/components/home/FeaturedProductsSection";
import { FileFormatSliderSection } from "@/components/home/FileFormatSliderSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HomeCompareSection } from "@/components/home/HomeCompareSection";
import { HomeFaqSection } from "@/components/home/HomeFaqSection";
import { LiveTickerSection } from "@/components/home/LiveTickerSection";
import { RecentlyAddedAndSellerBanner } from "@/components/home/RecentlyAddedAndSellerBanner";
import { ReviewsAndStepsSection } from "@/components/home/ReviewsAndStepsSection";
import { SpotlightStackSection } from "@/components/home/SpotlightStackSection";
import { TrendingProductsSection } from "@/components/home/TrendingProductsSection";
import { UpdatedAssetsSection } from "@/components/home/UpdatedAssetsSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import {
  RevealSection,
  ScrollProgressBar,
} from "@/components/shared/MotionPrimitives";
import type { DigitalFileType } from "@/constants/domain";
import {
  fetchActiveCategories,
  fetchPublicProducts,
} from "@/lib/api/catalog";

async function HomeContentLoader() {
  const [
    categories,
    catalogResult,
    featuredResult,
    trendingResult,
    creators,
    homeReviews,
  ] = await Promise.all([
    fetchActiveCategories(),
    fetchPublicProducts({ sort: "recent", limit: 24 }),
    fetchPublicProducts({ sort: "recent", limit: 6 }),
    fetchPublicProducts({ sort: "popular", limit: 5 }),
    fetchPublicCreatorsAction(6),
    fetchHomeReviewsAction(6),
  ]);

  const recentProducts = catalogResult.products;
  const featuredProducts = featuredResult.products;
  const totalProducts = catalogResult.meta.total || recentProducts.length;
  const trendingProducts = trendingResult.products;

  const formatCounts: Partial<Record<DigitalFileType, number>> = {};
  for (const product of recentProducts) {
    formatCounts[product.fileType] = (formatCounts[product.fileType] ?? 0) + 1;
  }

  const compareProducts =
    trendingProducts.length >= 2 ? trendingProducts : recentProducts;

  return (
    <main className="w-full flex flex-col">
      <ScrollProgressBar />

      {/* H1: Hero + Search + Dual Parallax Marquees */}
      <HeroSection
        categories={categories}
        previewProducts={recentProducts}
      />

      {/* Live Velocity Ticker */}
      <LiveTickerSection
        products={recentProducts}
        categories={categories}
      />

      {/* H2: Pinned Horizontal File Format Showcase (no outer transform wrapper) */}
      <FileFormatSliderSection
        formatCounts={formatCounts}
        totalProducts={totalProducts}
      />

      {/* Category Bento Showcase */}
      <RevealSection>
        <CategoriesBentoSection categories={categories} />
      </RevealSection>

      {/* H4: Draggable Spotlight Stack */}
      <SpotlightStackSection products={recentProducts} />

      {/* H10: 3D Perspective Creator Deals (only renders if active discounts exist) */}
      <CreatorDealsSection products={recentProducts} />

      {/* H5: Featured Products with Staggered Tilt Cards */}
      <FeaturedProductsSection products={featuredProducts} />

      {/* H6: Trending Ranked List with Cursor Floating Preview */}
      <TrendingProductsSection products={trendingProducts} />

      {/* H11: Sticky Scroll Spec Compare Matrix */}
      <HomeCompareSection products={compareProducts} />

      {/* H7: Featured Creators Strip */}
      <FeaturedCreatorsSection
        creators={creators}
        products={recentProducts}
      />

      {/* H12: Velocity-Skewed Changelog & Releases */}
      <UpdatedAssetsSection products={recentProducts} />

      {/* Why PixelMart */}
      <RevealSection>
        <WhyChooseSection />
      </RevealSection>

      {/* H8: Dual Marquee Reviews + H3: Sticky Stacked Steps */}
      <ReviewsAndStepsSection reviews={homeReviews} />

      {/* H13: CRAFT / FASTER AI Curtain Portal */}
      <AiPortalSection
        products={recentProducts}
        categories={categories}
        totalProducts={totalProducts}
      />

      {/* Quick FAQs */}
      <RevealSection>
        <HomeFaqSection />
      </RevealSection>

      {/* H5: Recently Added + H9: Interactive 90/10 Earnings Calculator Banner */}
      <RecentlyAddedAndSellerBanner recentProducts={recentProducts} />
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-14 flex flex-col gap-8 animate-pulse">
          <div className="h-64 rounded-card bg-snow border border-fog" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="h-60 rounded-card bg-snow border border-fog" />
            <div className="h-60 rounded-card bg-snow border border-fog" />
            <div className="h-60 rounded-card bg-snow border border-fog" />
          </div>
        </main>
      }
    >
      <HomeContentLoader />
    </Suspense>
  );
}