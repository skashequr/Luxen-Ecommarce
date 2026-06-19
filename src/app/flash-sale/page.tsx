import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FlashSale } from "@/components/home/flash-sale";
import { getActiveFlashSales } from "@/server/services/flashSales";

export const metadata = { title: "Flash Sale" };
export const dynamic = "force-dynamic";

export default async function FlashSalePage() {
  const flashSales = await getActiveFlashSales();
  return (
    <>
      <Header />
      <main>
        <div className="bg-navy py-12 px-4 text-center">
          <p className="text-gold text-sm font-medium tracking-[0.2em] uppercase mb-2">⚡ Limited Time</p>
          <h1 className="font-serif text-4xl font-bold text-ivory">Flash Sale</h1>
          <p className="text-ivory/60 mt-2 text-sm">Unmissable deals that won't last long. Grab yours now!</p>
        </div>
        <FlashSale products={flashSales} />
      </main>
      <Footer />
    </>
  );
}
