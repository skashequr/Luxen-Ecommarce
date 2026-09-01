"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, ImageIcon, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createBanner,
  updateBanner,
  deleteBanner as deleteBannerAction,
  toggleBanner,
} from "@/server/actions/banners";

type Position = "hero" | "homepage-mid" | "category" | "sidebar" | "popup";
export interface AdminBannerRow {
  id: string; title: string; subtitle: string; image: string;
  link: string; position: Position; active: boolean; order: number;
}
type Banner = AdminBannerRow;

const POSITIONS: Position[] = ["hero", "homepage-mid", "category", "sidebar", "popup"];

type F = { title: string; subtitle: string; image: string; link: string; position: Position; active: boolean; order: string };
const empty: F = { title: "", subtitle: "", image: "", link: "", position: "hero", active: true, order: "1" };

export function AdminBannersClient({ initial }: { initial: AdminBannerRow[] }) {
  const router = useRouter();
  const [banners, setBanners] = useState<Banner[]>(initial);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<F>(empty);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const f = (k: keyof F, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));
  const openAdd  = () => { setEditId(null); setForm(empty); setShowModal(true); };
  const openEdit = (b: Banner) => {
    setEditId(b.id);
    setForm({ title: b.title, subtitle: b.subtitle, image: b.image, link: b.link, position: b.position, active: b.active, order: String(b.order) });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data: Banner = { id: editId ?? `bn${Date.now()}`, title: form.title, subtitle: form.subtitle, image: form.image, link: form.link, position: form.position, active: form.active, order: Number(form.order) };
    const input = {
      title: form.title, subtitle: form.subtitle, image: form.image,
      link: form.link, position: form.position, isActive: form.active,
      displayOrder: Number(form.order),
    };
    if (editId) { setBanners((p) => p.map((b) => b.id === editId ? data : b)); await updateBanner(editId, input); }
    else { setBanners((p) => [...p, data]); await createBanner(input); }
    setShowModal(false);
    router.refresh();
  };

  const toggleActive = (id: string, next: boolean) => {
    setBanners((p) => p.map((b) => b.id === id ? { ...b, active: next } : b));
    void toggleBanner(id, next);
  };

  const posColor: Record<Position, string> = {
    hero: "bg-purple-100 text-purple-700",
    "homepage-mid": "bg-blue-100 text-blue-700",
    category: "bg-green-100 text-green-700",
    sidebar: "bg-orange-100 text-orange-700",
    popup: "bg-red-100 text-red-700",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Banners</h1>
          <p className="text-muted text-sm">{banners.length} banners · {banners.filter((b) => b.active).length} active</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm">
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      <div className="grid gap-4">
        {banners.map((b) => (
          <div key={b.id} className="bg-white dark:bg-navy rounded-2xl shadow-card p-5 flex items-center gap-4 flex-wrap">
            <div className="w-24 h-16 rounded-xl bg-navy/5 dark:bg-ivory/5 flex items-center justify-center flex-shrink-0 overflow-hidden border border-navy/10 dark:border-ivory/10">
              {b.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b.image} alt={b.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              ) : <ImageIcon className="w-6 h-6 text-muted/30" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <p className="font-bold">{b.title}</p>
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full capitalize", posColor[b.position])}>{b.position}</span>
                <span className="text-xs text-muted">Order: {b.order}</span>
              </div>
              <p className="text-sm text-muted">{b.subtitle}</p>
              <p className="text-xs text-gold mt-1 font-mono">{b.link}</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => toggleActive(b.id, !b.active)} className={cn("relative w-10 h-5 rounded-full transition-colors flex-shrink-0", b.active ? "bg-gold" : "bg-navy/20 dark:bg-ivory/20")}>
                <div className={cn("absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform", b.active && "translate-x-5")} />
              </button>
              <button onClick={() => openEdit(b)} className="p-1.5 rounded-lg hover:bg-gold/10 text-muted hover:text-gold transition-colors"><Edit2 className="w-4 h-4" /></button>
              <button onClick={() => setDeleteId(b.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10">
              <h3 className="font-bold text-lg">{editId ? "Edit Banner" : "Add Banner"}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div><label className="lbl">Title *</label><input value={form.title} onChange={(e) => f("title", e.target.value)} required placeholder="New Collection 2026" className="inp" /></div>
              <div><label className="lbl">Subtitle</label><input value={form.subtitle} onChange={(e) => f("subtitle", e.target.value)} placeholder="Short tagline" className="inp" /></div>
              <div><label className="lbl">Image URL *</label><input value={form.image} onChange={(e) => f("image", e.target.value)} required placeholder="/images/banners/..." className="inp" /></div>
              <div><label className="lbl">Link URL *</label><input value={form.link} onChange={(e) => f("link", e.target.value)} required placeholder="/new-arrivals" className="inp" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="lbl">Position *</label>
                  <select value={form.position} onChange={(e) => f("position", e.target.value)} className="inp bg-white dark:bg-navy capitalize">
                    {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div><label className="lbl">Display Order</label><input type="number" value={form.order} onChange={(e) => f("order", e.target.value)} min={1} className="inp" /></div>
              </div>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => f("active", !form.active)} className={cn("relative w-10 h-5 rounded-full transition-colors", form.active ? "bg-gold" : "bg-navy/20")}>
                  <div className={cn("absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform", form.active && "translate-x-5")} />
                </button>
                <span className="text-sm">{form.active ? "Active" : "Inactive"}</span>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 h-10 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 h-10 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm flex items-center justify-center gap-2"><Check className="w-4 h-4" />{editId ? "Save" : "Add"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
            <h3 className="font-bold text-lg mb-2">Delete Banner?</h3>
            <p className="text-muted text-sm mb-5">This banner will be removed from the website.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 h-10 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">Cancel</button>
              <button onClick={() => { const id = deleteId; setBanners((p) => p.filter((b) => b.id !== id)); setDeleteId(null); void deleteBannerAction(id); router.refresh(); }} className="flex-1 h-10 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 text-sm">Delete</button>
            </div>
          </div>
        </div>
      )}
      <style jsx>{`
        .inp{width:100%;height:2.5rem;padding:0 0.75rem;border-radius:0.75rem;border:1px solid rgba(26,58,74,0.2);background:transparent;font-size:0.875rem;outline:none;transition:border-color 0.2s}
        .inp:focus{border-color:#a0d5e9}
        .lbl{display:block;font-size:0.625rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;margin-bottom:0.375rem}
      `}</style>
    </div>
  );
}
