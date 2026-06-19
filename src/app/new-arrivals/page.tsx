import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ProductListingClient } from "@/components/product/product-listing-client";
import { getProducts } from "@/server/services/products";

export const metadata = { title: "New Arrivals" };
export const dynamic = "force-dynamic";

export default async function NewArrivalsPage() {
  const newArrivals = await getProducts({ isNew: true });
  const products = newArrivals.length > 0 ? newArrivals : await getProducts();
  return (
    <>
      <Header />
      <main>
        <div className="bg-navy py-12 px-4 text-center">
          <p className="text-gold text-sm font-medium tracking-[0.2em] uppercase mb-2">Fresh In</p>
          <h1 className="font-serif text-4xl font-bold text-ivory">New Arrivals</h1>
        </div>
        <ProductListingClient initialProducts={products} />
      </main>
      <Footer />
    </>
  );
}
