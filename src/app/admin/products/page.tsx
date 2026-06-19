import { AdminProductsClient } from "@/components/admin/products-client";
import { getAllProductsAdmin } from "@/server/services/products";
import { getAllCategoriesAdmin } from "@/server/services/categories";

export const metadata = { title: "Products | Luxen Admin" };

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getAllProductsAdmin(),
    getAllCategoriesAdmin(),
  ]);
  return <AdminProductsClient products={products} categories={categories} />;
}
