import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main>
        <div className="container mx-auto px-4 py-8">
          <h1 className="font-serif text-2xl lg:text-3xl font-bold mb-8">Checkout</h1>
          <CheckoutClient />
        </div>
      </main>
      <Footer />
    </>
  );
}
