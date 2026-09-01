"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Edit2, Trash2, Package, ChevronUp, ChevronDown, X, GripHorizontal } from "lucide-react";
import { deleteProduct as deleteProductAction, reorderProducts } from "@/server/actions/products";
import { toast } from "@/components/ui/toaster";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Product, Category } from "@/types";

export function AdminProductsClient({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"name" | "price" | "stock" | "date">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [orderedProducts, setOrderedProducts] = useState(products);
  const [isReordering, setIsReordering] = useState(false);

  const filtered = orderedProducts
    .filter((p) => {
      const q = search.toLowerCase();
      const matchSearch = p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchCat = catFilter === "all" || p.category.id === catFilter;
      const matchStock =
        stockFilter === "all" ? true :
        stockFilter === "out" ? p.stock === 0 :
        stockFilter === "low" ? p.stock > 0 && p.stock < 10 : true;
      return matchSearch && matchCat && matchStock;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortBy === "name")  cmp = a.name.localeCompare(b.name);
      if (sortBy === "price") cmp = a.price - b.price;
      if (sortBy === "stock") cmp = a.stock - b.stock;
      if (sortBy === "date")  cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });

  const handleDragStart = (e: React.DragEvent, productId: string) => {
    setDraggedId(productId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    // Reorder products
    const draggedIndex = orderedProducts.findIndex((p) => p.id === draggedId);
    const targetIndex = orderedProducts.findIndex((p) => p.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedId(null);
      return;
    }

    const newOrder = [...orderedProducts];
    const [dragged] = newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, dragged);

    setOrderedProducts(newOrder);
    setDraggedId(null);

    // Save to server
    setIsReordering(true);
    const result = await reorderProducts(newOrder.map((p) => p.id));
    setIsReordering(false);

    if (result.ok) {
      toast.success("Products reordered successfully!");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to reorder products");
      setOrderedProducts(products); // Revert on error
    }
  };

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortBy(col); setSortDir("asc"); }
  };

  const SortBtn = ({ col }: { col: typeof sortBy }) =>
    sortBy === col
      ? sortDir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
      : null;

  const outOfStock = orderedProducts.filter((p) => p.stock === 0).length;
  const lowStock   = orderedProducts.filter((p) => p.stock > 0 && p.stock < 10).length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Products</h1>
          <p className="text-muted text-sm">
            {orderedProducts.length} total
            {outOfStock > 0 && <> · <span className="text-red-500">{outOfStock} out of stock</span></>}
            {lowStock > 0   && <> · <span className="text-yellow-500">{lowStock} low stock</span></>}
          </p>
        </div>
        <button
          onClick={() => router.push("/admin/products/new")}
          className="flex items-center gap-2 px-4 py-2.5 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 transition-opacity text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Reorder Info */}
      <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl flex items-center gap-2">
        <GripHorizontal className="w-4 h-4 text-blue-500 flex-shrink-0" />
        <p className="text-xs text-blue-700 dark:text-blue-400">
          <span className="font-semibold">Drag products</span> to reorder them. This affects their display order on product listing pages.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-navy rounded-2xl p-4 shadow-card mb-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
          className="h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold"
        >
          <option value="all">All Stock</option>
          <option value="out">Out of Stock</option>
          <option value="low">Low Stock (&lt;10)</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-navy rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-navy/5 dark:bg-ivory/5 text-left">
              <tr>
                <th className="px-4 py-3 w-8"></th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide cursor-pointer select-none" onClick={() => toggleSort("name")}>
                  <span className="flex items-center gap-1">Product <SortBtn col="name" /></span>
                </th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Category</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">SKU</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-right cursor-pointer select-none" onClick={() => toggleSort("price")}>
                  <span className="flex items-center justify-end gap-1">Price <SortBtn col="price" /></span>
                </th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-center cursor-pointer select-none" onClick={() => toggleSort("stock")}>
                  <span className="flex items-center justify-center gap-1">Stock <SortBtn col="stock" /></span>
                </th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide">Badges</th>
                <th className="px-4 py-3 font-semibold text-muted text-xs uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5 dark:divide-ivory/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-muted">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>No products found</p>
                  </td>
                </tr>
              ) : filtered.map((p) => (
                <tr
                  key={p.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, p.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, p.id)}
                  className={cn(
                    "transition-colors cursor-move",
                    draggedId === p.id ? "bg-gold/20 opacity-60" : "hover:bg-gold/5",
                    isReordering && "opacity-75 pointer-events-none"
                  )}
                >
                  <td className="px-4 py-3">
                    <GripHorizontal className="w-4 h-4 text-muted" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center text-xl flex-shrink-0 overflow-hidden">
                        {p.images[0]?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).replaceWith(Object.assign(document.createElement("span"), { textContent: "🛍️" })); }} />
                        ) : "🛍️"}
                      </div>
                      <div>
                        <p className="font-medium line-clamp-1 max-w-[180px]">{p.name}</p>
                        {p.brand && <p className="text-xs text-muted">{p.brand}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted text-xs">{p.category.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{p.sku}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-bold text-gold">{formatPrice(p.price)}</span>
                    {p.comparePrice && (
                      <span className="text-xs text-muted line-through block">{formatPrice(p.comparePrice)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      "font-bold text-sm",
                      p.stock === 0 ? "text-red-500" : p.stock < 10 ? "text-yellow-500" : "text-green-600"
                    )}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.isNew        && <span className="text-[10px] px-1.5 py-0.5 bg-blue-100   text-blue-700   rounded-full font-semibold">New</span>}
                      {p.isFeatured   && <span className="text-[10px] px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded-full font-semibold">Featured</span>}
                      {p.isBestSeller && <span className="text-[10px] px-1.5 py-0.5 bg-amber-100  text-amber-700  rounded-full font-semibold">Best Seller</span>}
                      {p.isOnSale     && <span className="text-[10px] px-1.5 py-0.5 bg-red-100    text-red-700    rounded-full font-semibold">Sale</span>}
                      {p.stock === 0  && <span className="text-[10px] px-1.5 py-0.5 bg-red-100    text-red-700    rounded-full font-semibold">Out of Stock</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => router.push(`/admin/products/${p.id}/edit`)}
                        className="p-1.5 rounded-lg hover:bg-gold/10 text-muted hover:text-gold transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(p.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-navy/5 dark:border-ivory/5 text-xs text-muted flex items-center justify-between">
          <span>Showing {filtered.length} of {orderedProducts.length} products</span>
          {(search || catFilter !== "all" || stockFilter !== "all") && (
            <button
              onClick={() => { setSearch(""); setCatFilter("all"); setStockFilter("all"); }}
              className="flex items-center gap-1 text-gold hover:opacity-80 transition-opacity"
            >
              <X className="w-3 h-3" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-5 h-5 text-red-500" />
            </div>
            <h3 className="font-bold text-lg text-center mb-2">Delete Product?</h3>
            <p className="text-muted text-sm text-center mb-5">This will permanently remove the product and cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 h-10 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">
                Cancel
              </button>
              <button
                onClick={async () => {
                  const res = await deleteProductAction(deleteId);
                  setDeleteId(null);
                  if (res.ok) { toast.success("Product deleted."); router.refresh(); }
                  else toast.error("Could not delete product.");
                }}
                className="flex-1 h-10 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-colors text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
