import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/home/hero";
import { CategoriesGrid } from "@/components/home/categories-grid";
import { ProductSection } from "@/components/home/product-section";
import { FlashSale } from "@/components/home/flash-sale";
import { WhyLuxen } from "@/components/home/why-luxen";
import { Reviews } from "@/components/home/reviews";
import { Newsletter } from "@/components/home/newsletter";
import { BlogPreview } from "@/components/home/blog-preview";
import { FAQSection } from "@/components/home/faq-section";
import { BrandStory } from "@/components/home/brand-story";
import { Reveal } from "@/components/ui/reveal";
import { getProducts } from "@/server/services/products";
import { getCategoriesWithCounts } from "@/server/services/categories";
import { getApprovedReviews } from "@/server/services/reviews";
import { getBlogPosts } from "@/server/services/blog";
import { getActiveFlashSales } from "@/server/services/flashSales";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, newArrivals, bestSellers, featured, reviews, posts, flashSales] =
    await Promise.all([
      getCategoriesWithCounts(),
      getProducts({ isNew: true, limit: 8 }),
      getProducts({ isBestSeller: true, limit: 8 }),
      getProducts({ isFeatured: true, limit: 8 }),
      getApprovedReviews(4),
      getBlogPosts(3),
      getActiveFlashSales(),
    ]);

  const fallback = await getProducts({ limit: 4 });

  return (
    <>
      <Header />
      <main>
        <Hero />
        {/* <Reveal>
          <CategoriesGrid categories={categories} />
        </Reveal> */}
        <Reveal>
          <ProductSection
            accent="Just Arrived"
            title="New Arrivals"
            subtitle="The latest additions to our curated luxury collection"
            products={newArrivals.length > 0 ? newArrivals : fallback}
            viewAllHref="/new-arrivals"
            viewAllLabel="All New Arrivals"
          />
        </Reveal>
        {/* <Reveal>
          <FlashSale products={flashSales} />
        </Reveal> */}
        {/* <Reveal>
          <ProductSection
            accent="Top Picks"
            title="Best Sellers"
            subtitle="Our most-loved products, chosen by thousands of happy customers"
            products={bestSellers.length > 0 ? bestSellers : fallback}
            viewAllHref="/best-sellers"
            viewAllLabel="View Best Sellers"
            dark
          />
        </Reveal> */}
        {/* <Reveal>
          <ProductSection
            accent="Curated For You"
            title="Featured Collection"
            subtitle="Handpicked pieces that define modern luxury"
            products={featured.length > 0 ? featured : fallback}
            viewAllHref="/new-arrivals"
          />
        </Reveal> */}
        {/* <Reveal>
          <BrandStory />
        </Reveal> */}
        {/* <Reveal>
          <WhyLuxen />
        </Reveal> */}
        <Reveal>
          <Reviews reviews={reviews} />
        </Reveal>
        {/* <Reveal>
          <BlogPreview posts={posts} />
        </Reveal> */}
        <Reveal>
          <FAQSection />
        </Reveal>
        {/* <Reveal>
          <Newsletter />
        </Reveal> */}
      </main>
      <Footer />
    </>
  );
}
