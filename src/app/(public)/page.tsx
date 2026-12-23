import { Suspense } from "react";
import { fetchPublicCreatorsAction } from "@/actions/analytics";
import { fetchHomeReviewsAction } from "@/actions/reviews";
import { CategoriesBentoSection } from "@/components/home/CategoriesBentoSection";
import { FeaturedCreatorsSection } from "@/components/home/FeaturedCreatorsSection";
import { FeaturedProductsSection } from "@/components/home/FeaturedProductsSection";
import { FileFormatSliderSection } from "@/components/home/FileFormatSliderSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HomeFaqSection } from "@/components/home/HomeFaqSection";
import { LiveTickerSection } from "@/components/home/LiveTickerSection";
import { RecentlyAddedAndSellerBanner } from "@/components/home/RecentlyAddedAndSellerBanner";
import { ReviewsAndStepsSection } from "@/components/home/ReviewsAndStepsSection";
import { SpotlightStackSection } from "@/components/home/SpotlightStackSection";
import { TrendingProductsSection } from "@/components/home/TrendingProductsSection";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import {
  HeroEntrance,
  RevealSection,
  ScrollProgressBar,
  ScrollScaleSection,
} from "@/components/shared/MotionPrimitives";
import {
  fetchActiveCategories,
  fetchPublicProducts,
} from "@/lib/api/catalog";

async function HomeContentLoader() {
  const [
    categories,
    featuredResult,
    trendingResult,
    creators,
    homeReviews,
  ] = await Promise.all([
    fetchActiveCategories(),
    fetchPublicProducts({ sort: "recent", limit: 6 }),
    fetchPublicProducts({ sort: "popular", limit: 5 }),
    fetchPublicCreatorsAction(6),
    fetchHomeReviewsAction(6),
  ]);

  const featuredProducts = featuredResult.products;
  const trendingProducts = trendingResult.products;

  return (
    <main className="w-full flex flex-col">
      <ScrollProgressBar />

      <HeroEntrance>
        <HeroSection
          categories={categories}
          previewProducts={featuredProducts}
        />
      </HeroEntrance>

      <LiveTickerSection
        products={featuredProducts}
        categories={categories}
      />

      <RevealSection>
        <FileFormatSliderSection />
      </RevealSection>

      <ScrollScaleSection>
        <CategoriesBentoSection categories={categories} />
      </ScrollScaleSection>

      <RevealSection>
        <SpotlightStackSection products={featuredProducts} />
      </RevealSection>

      <RevealSection>
        <FeaturedProductsSection products={featuredProducts} />
      </RevealSection>

      <ScrollScaleSection>
        <TrendingProductsSection products={trendingProducts} />
      </ScrollScaleSection>

      <RevealSection>
        <FeaturedCreatorsSection creators={creators} />
      </RevealSection>

      <ScrollScaleSection>
        <WhyChooseSection />
      </ScrollScaleSection>

      <RevealSection>
        <ReviewsAndStepsSection reviews={homeReviews} />
      </RevealSection>

      <RevealSection>
        <HomeFaqSection />
      </RevealSection>

      <RevealSection>
        <RecentlyAddedAndSellerBanner recentProducts={featuredProducts} />
      </RevealSection>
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