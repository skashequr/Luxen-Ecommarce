"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, FolderOpen, X, Check } from "lucide-react";
import {
  createCategory,
  updateCategory as updateCategoryAction,
  deleteCategory as deleteCategoryAction,
} from "@/server/actions/categories";
import { toast } from "@/components/ui/toaster";
import type { Category } from "@/types";

type FormData = { name: string; slug: string; description: string; image: string };
const emptyForm: FormData = { name: "", slug: "", description: "", image: "" };

function toSlug(s: string) {
  return s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

export function AdminCategoriesClient({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (c: Category) => {
    setEditId(c.id);
    setForm({ name: c.name, slug: c.slug, description: c.description ?? "", image: c.image });
    setShowModal(true);
  };

  const f = (key: keyof FormData, val: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === "name" && !editId) next.slug = toSlug(val);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name,
      slug: form.slug || toSlug(form.name),
      description: form.description,
      image: form.image || "/images/categories/default.jpg",
    };
    const res = editId
      ? await updateCategoryAction(editId, data)
      : await createCategory(data);
    setShowModal(false);
    if (res.ok) { toast.success(editId ? "Category updated." : "Category added."); router.refresh(); }
    else toast.error("Could not save category.");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Categories</h1>
          <p className="text-muted text-sm">{categories.length} categories</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 transition-opacity text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white dark:bg-navy rounded-2xl shadow-card p-5 flex items-center gap-4"
          >
            <div className="w-14 h-14 rounded-xl bg-gold/10 flex items-center justify-center flex-shrink-0 text-2xl">
              <FolderOpen className="w-7 h-7 text-gold" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold truncate">{cat.name}</p>
              <p className="text-xs text-muted font-mono">{cat.slug}</p>
              {cat.productCount !== undefined && (
                <p className="text-xs text-muted mt-1">{cat.productCount} products</p>
              )}
              {cat.description && (
                <p className="text-xs text-muted line-clamp-1 mt-0.5">{cat.description}</p>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => openEdit(cat)}
                className="p-1.5 rounded-lg hover:bg-gold/10 text-muted hover:text-gold transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeleteId(cat.id)}
                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-navy/10 dark:border-ivory/10">
              <h3 className="font-bold text-lg">{editId ? "Edit Category" : "Add Category"}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-navy/10 dark:hover:bg-ivory/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => f("name", e.target.value)}
                  required
                  placeholder="e.g. Watches"
                  className="w-full h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Slug *</label>
                <input
                  value={form.slug}
                  onChange={(e) => f("slug", e.target.value)}
                  required
                  placeholder="watches"
                  className="w-full h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm font-mono focus:outline-none focus:border-gold transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => f("description", e.target.value)}
                  rows={2}
                  placeholder="Short category description..."
                  className="w-full px-3 py-2 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Image URL</label>
                <input
                  value={form.image}
                  onChange={(e) => f("image", e.target.value)}
                  placeholder="/images/categories/watches.jpg"
                  className="w-full h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold transition-colors"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 h-10 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 h-10 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />{editId ? "Save" : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white dark:bg-navy rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-5 h-5 text-red-500" />
            </div>
            <h3 className="font-bold text-lg mb-2">Delete Category?</h3>
            <p className="text-muted text-sm mb-5">Products in this category will not be deleted, but they will lose their category assignment.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 h-10 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">Cancel</button>
              <button onClick={async () => { const res = await deleteCategoryAction(deleteId); setDeleteId(null); if (res.ok) { toast.success("Category deleted."); router.refresh(); } else toast.error("Could not delete category."); }} className="flex-1 h-10 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 text-sm">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
