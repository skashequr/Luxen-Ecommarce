"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "../db/connect";
import { Banner } from "../models/Banner";
import { requireAdmin } from "../guard";

export type BannerInput = {
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  position?: string;
  isActive?: boolean;
  displayOrder?: number;
};

export async function createBanner(input: BannerInput) {
  await requireAdmin();
  await connectDB();
  await Banner.create({
    title: input.title,
    subtitle: input.subtitle,
    image: input.image,
    link: input.link,
    position: input.position ?? "home_hero",
    isActive: input.isActive ?? true,
    displayOrder: input.displayOrder ?? 0,
  });
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: true };
}

export async function updateBanner(id: string, input: Partial<BannerInput>) {
  await requireAdmin();
  await connectDB();
  await Banner.findByIdAndUpdate(id, input);
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteBanner(id: string) {
  await requireAdmin();
  await connectDB();
  await Banner.findByIdAndDelete(id);
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: true };
}

export async function toggleBanner(id: string, isActive: boolean) {
  await requireAdmin();
  await connectDB();
  await Banner.findByIdAndUpdate(id, { isActive });
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: true };
}
