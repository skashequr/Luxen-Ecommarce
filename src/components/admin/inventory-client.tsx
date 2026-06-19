"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Minus, Package, ArrowRight } from "lucide-react";
import { updateProductStock, adjustProductStock } from "@/server/actions/inventory";
import { toast } from "@/components/ui/toaster";
import type { Product } from "@/types";

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return <span className="text-[10px] uppercase tracking-[0.2em] px-2 py-1 rounded-full bg-red-100 text-red-700">Out of stock</span>;
  }
  if (stock < 10) {
    return <span className="text-[10px] uppercase tracking-[0.2em] px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">Low stock</span>;
  }
  return <span className="text-[10px] uppercase tracking-[0.2em] px-2 py-1 rounded-full bg-green-100 text-green-700">In stock</span>;
}

export function AdminInventoryClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const [inventory, setInventory] = useState<Product[]>(products);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [editStock, setEditStock] = useState<Record<string, string>>({});
  const [loadingIds, setLoadingIds] = useState<string[]>([]);

  const filteredProducts = useMemo(() => {
    return inventory.filter((product) => {
      const query = search.trim().toLowerCase();
      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.name.toLowerCase().includes(query);

      const matchesFilter =
        stockFilter === "all"
          ? true
          : stockFilter === "low"
          ? product.stock > 0 && product.stock < 10
          : product.stock === 0;

      return matchesSearch && matchesFilter;
    });
  }, [inventory, search, stockFilter]);

  const isLoading = (id: string) => loadingIds.includes(id);

  const setStockValue = (id: string, value: string) =>
    setEditStock((prev) => ({ ...prev, [id]: value }));

  const handleUpdateStock = async (productId: string) => {
    const rawValue = editStock[productId] ?? String(inventory.find((item) => item.id === productId)?.stock ?? 0);
    const stockValue = Number(rawValue);
    if (Number.isNaN(stockValue) || stockValue < 0) {
      toast.error("Enter a valid stock number.");
      return;
    }

    setLoadingIds((prev) => [...prev, productId]);
    const result = await updateProductStock(productId, stockValue);
    setLoadingIds((prev) => prev.filter((id) => id !== productId));

    if (result.ok) {
      setInventory((prev) =>
        prev.map((product) =>
          product.id === productId ? { ...product, stock: stockValue } : product
        )
      );
      toast.success("Stock updated.");
    } else {
      toast.error("Could not update stock.");
    }
    router.refresh();
  };

  const handleAdjustStock = async (productId: string, delta: number) => {
    setLoadingIds((prev) => [...prev, productId]);
    const result = await adjustProductStock(productId, delta);
    setLoadingIds((prev) => prev.filter((id) => id !== productId));

    if (result.ok) {
      setInventory((prev) =>
        prev.map((product) =>
          product.id === productId ? { ...product, stock: result.stock } : product
        )
      );
      setEditStock((prev) => ({ ...prev, [productId]: String(result.stock) }));
      toast.success("Stock adjusted.");
    } else {
      toast.error("Could not adjust stock.");
    }
    router.refresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Inventory Management</h1>
          <p className="text-muted text-sm">Track stock levels, adjust quantities, and keep products ready for sale.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-navy/20 bg-white text-sm text-navy hover:bg-navy/5 transition-colors"
          >
            <Package className="w-4 h-4" /> View Products
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-4 mb-6">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px_180px] items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU or category..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as "all" | "low" | "out")}
            className="h-11 px-4 rounded-2xl border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold transition-colors"
          >
            <option value="all">All stock levels</option>
            <option value="low">Low stock (&lt;10)</option>
            <option value="out">Out of stock</option>
          </select>

          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="font-semibold text-navy dark:text-ivory">{filteredProducts.length}</span>
            products shown
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-navy rounded-2xl shadow-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-navy/5 dark:bg-ivory/5 text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/5 dark:divide-ivory/5">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-16 text-muted">No products match this filter.</td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gold/5 transition-colors">
                  <td className="px-4 py-4 max-w-[260px]">
                    <div className="font-medium text-navy dark:text-ivory">{product.name}</div>
                    <div className="text-xs text-muted mt-1">
                      {product.variants?.length ? `${product.variants.length} variants` : "No variants"}
                    </div>
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-muted">{product.sku}</td>
                  <td className="px-4 py-4 text-muted text-xs">{product.category.name}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-2">
                      <span className="font-bold text-navy dark:text-ivory">{product.stock}</span>
                      <StockBadge stock={product.stock} />
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="space-y-2">
                      <div className="grid grid-cols-[1fr_auto] gap-2">
                        <input
                          type="number"
                          min={0}
                          value={editStock[product.id] ?? String(product.stock)}
                          onChange={(e) => setStockValue(product.id, e.target.value)}
                          className="h-10 w-full px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                        />
                        <button
                          type="button"
                          disabled={isLoading(product.id)}
                          onClick={() => handleUpdateStock(product.id)}
                          className="h-10 rounded-xl bg-gold text-navy text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-70"
                        >
                          Save
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[ -5, -1, 1, 5 ].map((delta) => (
                          <button
                            key={delta}
                            type="button"
                            disabled={isLoading(product.id)}
                            onClick={() => handleAdjustStock(product.id, delta)}
                            className="inline-flex items-center justify-center h-9 min-w-[42px] rounded-xl border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-xs text-navy dark:text-ivory hover:bg-navy/5 transition-colors disabled:opacity-70"
                          >
                            {delta > 0 ? "+" : ""}{delta}
                          </button>
                        ))}
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
