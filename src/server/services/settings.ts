import { connectDB } from "../db/connect";
import { Settings } from "../models/Settings";

export type StoreSettings = {
  store: Record<string, unknown>;
  shipping: Record<string, unknown>;
  payment: Record<string, unknown>;
  notifications: Record<string, unknown>;
  seo: Record<string, unknown>;
};

export async function getSettings(): Promise<StoreSettings> {
  await connectDB();
  const doc = await Settings.findOne({ key: "default" }).lean();
  return {
    store: (doc?.store as Record<string, unknown>) ?? {},
    shipping: (doc?.shipping as Record<string, unknown>) ?? {},
    payment: (doc?.payment as Record<string, unknown>) ?? {},
    notifications: (doc?.notifications as Record<string, unknown>) ?? {},
    seo: (doc?.seo as Record<string, unknown>) ?? {},
  };
}
