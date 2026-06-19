"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "../db/connect";
import { Settings } from "../models/Settings";
import { requireAdmin } from "../guard";

export type SettingsInput = {
  store?: Record<string, unknown>;
  shipping?: Record<string, unknown>;
  payment?: Record<string, unknown>;
  notifications?: Record<string, unknown>;
  seo?: Record<string, unknown>;
};

export async function saveSettings(input: SettingsInput) {
  await requireAdmin();
  await connectDB();
  const set: Record<string, unknown> = {};
  if (input.store) set.store = input.store;
  if (input.shipping) set.shipping = input.shipping;
  if (input.payment) set.payment = input.payment;
  if (input.notifications) set.notifications = input.notifications;
  if (input.seo) set.seo = input.seo;

  await Settings.updateOne(
    { key: "default" },
    { $set: set, $setOnInsert: { key: "default" } },
    { upsert: true }
  );
  revalidatePath("/admin/settings");
  return { ok: true };
}
