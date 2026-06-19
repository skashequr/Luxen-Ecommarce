import { AdminEmailClient, type AdminSubscriberRow } from "@/components/admin/email-client";
import { getSubscribers } from "@/server/services/newsletter";

export const metadata = { title: "Email Marketing | Luxen Admin" };

export default async function AdminEmailPage() {
  const subscribers = await getSubscribers();
  const rows: AdminSubscriberRow[] = subscribers.map((s) => ({
    id: s.id,
    email: s.email,
    name: s.name,
    subscribedAt: s.subscribedAt,
    active: s.isActive,
  }));
  return <AdminEmailClient subscribers={rows} />;
}
