"use client";

import { useState } from "react";
import { Mail, Users, Send, Trash2, Plus, Search, Check } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { deleteSubscriber } from "@/server/actions/newsletter";

export interface AdminSubscriberRow {
  id: string; email: string; name: string; subscribedAt: string; active: boolean;
}
type Subscriber = AdminSubscriberRow;

interface Campaign {
  id: string; subject: string; status: "sent" | "draft" | "scheduled";
  recipients: number; opens: number; clicks: number; sentAt: string;
}

// Campaign history is illustrative — no email provider is configured.
const CAMPAIGNS: Campaign[] = [
  { id: "cm1", subject: "New Collection: Summer 2026 Arrivals", status: "sent", recipients: 1842, opens: 782, clicks: 234, sentAt: "2026-06-01" },
  { id: "cm2", subject: "Flash Sale — 20% Off This Weekend!", status: "sent", recipients: 1842, opens: 1105, clicks: 412, sentAt: "2026-05-25" },
];

type Tab = "subscribers" | "campaigns" | "compose";

export function AdminEmailClient({ subscribers }: { subscribers: AdminSubscriberRow[] }) {
  const [tab, setTab]         = useState<Tab>("subscribers");
  const [subs, setSubs]       = useState<Subscriber[]>(subscribers);
  const [campaigns, setCamps] = useState<Campaign[]>(CAMPAIGNS);
  const [search, setSearch]   = useState("");
  const [sent, setSent]       = useState(false);

  const [compose, setCompose] = useState({
    subject: "", body: "", to: "all",
  });

  const active   = subs.filter((s) => s.active).length;
  const inactive = subs.filter((s) => !s.active).length;

  const filteredSubs = subs.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const newCamp: Campaign = {
      id: `cm${Date.now()}`,
      subject: compose.subject,
      status: "sent",
      recipients: compose.to === "all" ? active : Math.floor(active * 0.3),
      opens: 0, clicks: 0,
      sentAt: new Date().toISOString().slice(0,10),
    };
    setCamps((p) => [newCamp, ...p]);
    setSent(true);
    setCompose({ subject: "", body: "", to: "all" });
    setTimeout(() => { setSent(false); setTab("campaigns"); }, 1500);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-ivory">Email Marketing</h1>
          <p className="text-muted text-sm">{subs.length} subscribers · {active} active</p>
        </div>
        <button onClick={() => setTab("compose")} className="flex items-center gap-2 px-4 py-2.5 bg-gold text-navy font-semibold rounded-xl hover:opacity-90 text-sm">
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Subscribers", value: subs.length,   icon: Users, color: "text-navy dark:text-ivory" },
          { label: "Active",            value: active,          icon: Check, color: "text-green-600" },
          { label: "Campaigns Sent",    value: campaigns.filter((c) => c.status === "sent").length, icon: Send, color: "text-blue-600" },
          { label: "Avg Open Rate",     value: "52%",           icon: Mail,  color: "text-gold" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-navy rounded-2xl shadow-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <stat.icon className="w-4 h-4 text-gold" />
            </div>
            <div>
              <p className={cn("text-xl font-bold", stat.color)}>{stat.value}</p>
              <p className="text-xs text-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white dark:bg-navy rounded-2xl shadow-card p-1.5 mb-5">
        {(["subscribers", "campaigns", "compose"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("flex-1 h-9 rounded-xl text-sm font-medium capitalize transition-all", tab === t ? "bg-navy dark:bg-ivory text-ivory dark:text-navy" : "text-muted hover:text-navy dark:hover:text-ivory")}>
            {t}
          </button>
        ))}
      </div>

      {/* Subscribers Tab */}
      {tab === "subscribers" && (
        <div>
          <div className="bg-white dark:bg-navy rounded-2xl p-4 shadow-card mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search subscribers..." className="w-full h-10 pl-10 pr-4 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold" />
            </div>
          </div>
          <div className="bg-white dark:bg-navy rounded-2xl shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-navy/5 dark:bg-ivory/5">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-muted text-xs uppercase tracking-wide">Subscriber</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted text-xs uppercase tracking-wide">Subscribed</th>
                  <th className="px-4 py-3 text-center font-semibold text-muted text-xs uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted text-xs uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/5 dark:divide-ivory/5">
                {filteredSubs.map((s) => (
                  <tr key={s.id} className="hover:bg-gold/5 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-xs text-muted">{s.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{formatDate(s.subscribedAt)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", s.active ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-gray-500")}>
                        {s.active ? "Active" : "Unsubscribed"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => { setSubs((p) => p.filter((sub) => sub.id !== s.id)); void deleteSubscriber(s.id); }} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-4 py-3 border-t border-navy/5 dark:border-ivory/5 text-xs text-muted">
              {filteredSubs.length} subscribers shown
            </div>
          </div>
        </div>
      )}

      {/* Campaigns Tab */}
      {tab === "campaigns" && (
        <div className="space-y-4">
          {campaigns.map((c) => (
            <div key={c.id} className="bg-white dark:bg-navy rounded-2xl shadow-card p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold">{c.subject}</p>
                    <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full capitalize", c.status === "sent" ? "bg-green-100 text-green-700" : c.status === "draft" ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700")}>
                      {c.status}
                    </span>
                  </div>
                  {c.sentAt && <p className="text-xs text-muted">Sent: {c.sentAt}</p>}
                </div>
                {c.status === "sent" && (
                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <p className="font-bold">{c.recipients.toLocaleString()}</p>
                      <p className="text-xs text-muted">Recipients</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-blue-600">{c.opens.toLocaleString()}</p>
                      <p className="text-xs text-muted">Opens ({c.recipients > 0 ? Math.round((c.opens / c.recipients) * 100) : 0}%)</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-gold">{c.clicks.toLocaleString()}</p>
                      <p className="text-xs text-muted">Clicks ({c.recipients > 0 ? Math.round((c.clicks / c.recipients) * 100) : 0}%)</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Compose Tab */}
      {tab === "compose" && (
        <div className="bg-white dark:bg-navy rounded-2xl shadow-card p-6">
          <h2 className="font-bold text-lg mb-5">Compose New Campaign</h2>
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Send To</label>
              <select value={compose.to} onChange={(e) => setCompose((p) => ({ ...p, to: e.target.value }))} className="w-full h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-white dark:bg-navy text-sm focus:outline-none focus:border-gold">
                <option value="all">All Subscribers ({active} active)</option>
                <option value="segment">High-Value Customers</option>
                <option value="new">New Subscribers (last 30 days)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Subject Line *</label>
              <input value={compose.subject} onChange={(e) => setCompose((p) => ({ ...p, subject: e.target.value }))} required placeholder="e.g. New Collection: Summer 2026 Now Available!" className="w-full h-10 px-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Email Body *</label>
              <textarea
                value={compose.body}
                onChange={(e) => setCompose((p) => ({ ...p, body: e.target.value }))}
                required
                rows={10}
                placeholder="Write your email content here. You can use HTML for rich formatting..."
                className="w-full px-3 py-3 rounded-xl border border-navy/20 dark:border-ivory/20 bg-transparent text-sm focus:outline-none focus:border-gold resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setCompose((p) => ({ ...p }))} className="flex-1 h-11 rounded-xl border border-navy/20 dark:border-ivory/20 text-sm font-medium hover:bg-navy/5 transition-colors">Save as Draft</button>
              <button type="submit" disabled={sent} className={cn("flex-1 h-11 font-semibold rounded-xl transition-all text-sm flex items-center justify-center gap-2", sent ? "bg-green-500 text-white" : "bg-gold text-navy hover:opacity-90")}>
                {sent ? <><Check className="w-4 h-4" /> Sent!</> : <><Send className="w-4 h-4" /> Send Campaign</>}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
