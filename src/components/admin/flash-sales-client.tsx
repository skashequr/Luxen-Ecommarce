"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, Zap, X, Check, Clock } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  createFlashSale,
  updateFlashSale,
  deleteFlashSale as deleteFlashSaleAction,
} from "@/server/actions/flashSales";

export interface AdminFlashRow {
  id: string;
  productId: string;
  productName: string;
  originalPrice: number;
  salePrice: number;
  stock: number;
  sold: number;
  endTime: string;
  active: boolean;
}
type FlashItem = AdminFlashRow;

export interface FlashProductOption {
  id: string;
  name: string;
  price: number;
}

type F = { productId: string; salePrice: string; stock: string; endTime: string; active: boolean };
const empty: F = { productId: "", salePrice: "", stock: "", endTime: "", active: true };

export function AdminFlashSalesClient({
  initial,
  products,
}: {
  initial: AdminFlashRow[];
  products: FlashProductOption[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<FlashItem[]>(initial);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<F>(empty);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const f = (k: keyof F, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));
  const selectedProduct = products.find((p) => p.id === form.productId);
  const originalPrice = selectedProduct?.price ?? 0;

  const openAdd = () => { setEditId(null); setForm({ ...empty, productId: products[0]?.id ?? "" }); setShowModal(true); };
  const openEdit = (item: FlashItem) => {
    setEditId(item.id);
    setForm({ productId: item.productId, salePrice: String(item.salePrice), stock: String(item.stock), endTime: item.endTime.slice(0, 16), active: item.active });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data: FlashItem = {
      id: editId ?? `f${Date.now()}`,
      productId: form.productId,
      productName: selectedProduct?.name ?? "",
      originalPrice,
      salePrice: Number(form.salePrice),
      stock: Number(form.stock),
      sold: editId ? (items.find((i) => i.id === editId)?.sold ?? 0) : 0,
      endTime: form.endTime,
      active: form.active,
    };
    const input = {
      productId: form.productId,
      flashPrice: Number(form.salePrice),
      flashStock: Number(form.stock),
      saleEndsAt: form.endTime,
      isActive: form.active,
    };
    if (editId) { setItems((p) => p.map((i) => i.id === editId ? data : i)); await updateFlashSale(editId, input); }
    else { setItems((p) => [data, ...p]); await createFlashSale(input); }
    setShowModal(false);
    router.refresh();
  };

  const isRunning = (item: FlashItem) => item.active && new Date(item.endTime).getTime() >= Date.now();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Flash Sales</h1>
          <p className="text-muted text-sm">{items.length} flash deals · {items.filter(isRunning).length} currently live</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm">
          <Plus className="w-4 h-4" /> Add Flash Deal
        </button>
      </div>

      <div className="space-y-4">
        {items.length === 0 && (
          <p className="text-muted text-sm py-10 text-center bg-white dark:bg-navy rounded-2xl shadow-card">No flash deals yet.</p>
        )}
        {items.map((item) => {
          const running = isRunning(item);
          const disc = item.originalPrice > 0 ? Math.round((1 - item.salePrice / item.originalPrice) * 100) : 0;
          const stockPct = item.stock > 0 ? Math.min(100, Math.round((item.sold / item.stock) * 100)) : 100;
          return (
            <div key={item.id} className={cn("bg-white dark:bg-navy rounded-2xl shadow-card p-5 border-l-4", running ? "border-gold" : item.active ? "border-blue-400" : "border-gray-300")}>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", running ? "bg-gold/20" : "bg-navy/5 dark:bg-ivory/5")}>
                    <Zap className={cn("w-5 h-5", running ? "text-gold" : "text-muted")} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{item.productName}</p>
                      {running && <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full animate-pulse">LIVE</span>}
                      {!item.active && <span className="text-xs bg-gray-100 text-gray-500 font-semibold px-2 py-0.5 rounded-full">Inactive</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-gold font-bold">{formatPrice(item.salePrice)}</span>
                      <span className="text-muted text-sm line-through">{formatPrice(item.originalPrice)}</span>
                      <span className="text-xs bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded-full">-{disc}%</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted mt-1">
                      <Clock className="w-3 h-3" />
                      Ends {formatDate(item.endTime)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-bold">{item.sold}/{item.stock} sold</p>
                    <div className="w-24 h-1.5 bg-navy/10 dark:bg-ivory/10 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-gold rounded-full" style={{ width: `${stockPct}%` }} />
                    </div>
                  </div>
                  <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-gold/10 text-muted hover:text-gold transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10">
              <h3 className="font-bold text-lg">{editId ? "Edit Flash Deal" : "Add Flash Deal"}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="lbl">Product *</label>
                <select value={form.productId} onChange={(e) => f("productId", e.target.value)} required className="inp bg-white dark:bg-navy">
                  <option value="" disabled>Select a product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({formatPrice(p.price)})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="lbl">Original Price (৳)</label>
                  <input type="number" value={originalPrice} readOnly className="inp opacity-70" />
                </div>
                <div>
                  <label className="lbl">Sale Price (৳) *</label>
                  <input type="number" value={form.salePrice} onChange={(e) => f("salePrice", e.target.value)} required min={0} className="inp" />
                </div>
                <div>
                  <label className="lbl">Stock Limit *</label>
                  <input type="number" value={form.stock} onChange={(e) => f("stock", e.target.value)} required min={1} className="inp" />
                </div>
                <div>
                  <label className="lbl">Active</label>
                  <div className="flex items-center h-10 gap-2">
                    <button type="button" onClick={() => f("active", !form.active)} className={cn("relative w-10 h-5 rounded-full transition-colors", form.active ? "bg-gold" : "bg-navy/20")}>
                      <div className={cn("absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform", form.active && "translate-x-5")} />
                    </button>
                    <span className="text-sm">{form.active ? "Yes" : "No"}</span>
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="lbl">End Time *</label>
                  <input type="datetime-local" value={form.endTime} onChange={(e) => f("endTime", e.target.value)} required className="inp" />
                </div>
              </div>
              {originalPrice > 0 && form.salePrice && (
                <div className="bg-gold/10 rounded-xl p-3 text-center">
                  <span className="text-gold font-bold">{Math.round((1 - Number(form.salePrice) / originalPrice) * 100)}% discount</span>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 h-10 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 h-10 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm flex items-center justify-center gap-2"><Check className="w-4 h-4" />{editId ? "Save" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
            <Trash2 className="w-10 h-10 text-red-400 mx-auto mb-3" />
            <h3 className="font-bold text-lg mb-2">Remove Flash Deal?</h3>
            <p className="text-muted text-sm mb-5">This flash deal will be removed from the sale page.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 h-10 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">Cancel</button>
              <button onClick={() => { const id = deleteId; setItems((p) => p.filter((i) => i.id !== id)); setDeleteId(null); void deleteFlashSaleAction(id); router.refresh(); }} className="flex-1 h-10 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 text-sm">Remove</button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .inp { width:100%; height:2.5rem; padding:0 0.75rem; border-radius:0.75rem; border:1px solid rgba(26,58,74,0.2); background:transparent; font-size:0.875rem; outline:none; transition:border-color 0.2s; }
        .inp:focus { border-color:#a0d5e9; }
        .lbl { display:block; font-size:0.625rem; font-weight:600; text-transform:uppercase; letter-spacing:0.05em; color:#64748b; margin-bottom:0.375rem; }
      `}</style>
    </div>
  );
}
