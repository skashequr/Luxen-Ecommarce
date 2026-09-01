"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "../db/connect";
import { Order } from "../models/Order";
import { Customer } from "../models/Customer";
import { requireAdmin } from "../guard";

export type OrderItemInput = {
  productId?: string;
  name: string;
  slug?: string;
  image?: string;
  variantLabel?: string;
  quantity: number;
  price: number;
};

export type CreateOrderInput = {
  fullName: string;
  email?: string;
  phone: string;
  address: string;
  area?: string;
  city: string;
  district?: string;
  postalCode?: string;
  items: OrderItemInput[];
  subtotal: number;
  discount?: number;
  shipping?: number;
  total: number;
  couponCode?: string;
  giftWrap?: boolean;
  orderNotes?: string;
  paymentMethod?: string;
};

function generateOrderNumber() {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `LXN-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export async function createOrder(
  input: CreateOrderInput
): Promise<{ ok: boolean; orderNumber?: string; error?: string }> {
  await connectDB();

  if (!input.items?.length) return { ok: false, error: "Cart is empty." };
  if (!input.fullName || !input.phone || !input.address || !input.city) {
    return { ok: false, error: "Missing required shipping details." };
  }

  const orderNumber = generateOrderNumber();
  await Order.create({
    orderNumber,
    customerEmail: input.email?.toLowerCase(),
    items: input.items,
    shippingAddress: {
      fullName: input.fullName,
      phone: input.phone,
      email: input.email,
      address: input.address,
      area: input.area,
      city: input.city,
      district: input.district,
      postalCode: input.postalCode,
    },
    subtotal: input.subtotal,
    discount: input.discount ?? 0,
    shipping: input.shipping ?? 0,
    total: input.total,
    couponCode: input.couponCode,
    giftWrap: input.giftWrap ?? false,
    orderNotes: input.orderNotes,
    paymentMethod: input.paymentMethod ?? "cash_on_delivery",
    paymentStatus: "pending",
    status: "pending",
  });

  // Upsert a customer record keyed by email.
  if (input.email) {
    await Customer.updateOne(
      { email: input.email.toLowerCase() },
      {
        $set: {
          name: input.fullName,
          phone: input.phone,
          city: input.city,
          lastOrderAt: new Date(),
        },
        $inc: { ordersCount: 1, totalSpent: input.total },
        $setOnInsert: { email: input.email.toLowerCase(), isActive: true },
      },
      { upsert: true }
    );
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin/customers");
  return { ok: true, orderNumber };
}

export async function createAdminOrder(
  input: CreateOrderInput & { status?: string; paymentStatus?: string }
): Promise<{ ok: boolean; orderNumber?: string; error?: string }> {
  await requireAdmin();
  await connectDB();

  if (!input.items?.length) return { ok: false, error: "Cart is empty." };
  if (!input.fullName || !input.phone || !input.address || !input.city) {
    return { ok: false, error: "Missing required shipping details." };
  }

  const orderNumber = generateOrderNumber();
  await Order.create({
    orderNumber,
    customerEmail: input.email?.toLowerCase(),
    items: input.items,
    shippingAddress: {
      fullName: input.fullName,
      phone: input.phone,
      email: input.email,
      address: input.address,
      area: input.area,
      city: input.city,
      district: input.district,
      postalCode: input.postalCode,
    },
    subtotal: input.subtotal,
    discount: input.discount ?? 0,
    shipping: input.shipping ?? 0,
    total: input.total,
    couponCode: input.couponCode,
    giftWrap: input.giftWrap ?? false,
    orderNotes: input.orderNotes,
    paymentMethod: input.paymentMethod ?? "cash_on_delivery",
    paymentStatus: input.paymentStatus ?? "pending",
    status: input.status ?? "pending",
  });

  // Upsert a customer record keyed by email.
  if (input.email) {
    await Customer.updateOne(
      { email: input.email.toLowerCase() },
      {
        $set: {
          name: input.fullName,
          phone: input.phone,
          city: input.city,
          lastOrderAt: new Date(),
        },
        $inc: { ordersCount: 1, totalSpent: input.total },
        $setOnInsert: { email: input.email.toLowerCase(), isActive: true },
      },
      { upsert: true }
    );
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin/customers");
  return { ok: true, orderNumber };
}

export async function updateOrderStatus(id: string, status: string) {
  await requireAdmin();
  await connectDB();
  await Order.findByIdAndUpdate(id, { status });
  revalidatePath("/admin/orders");
  return { ok: true };
}

export async function updateOrderDelivery(
  id: string,
  input: {
    courier?: string;
    trackingNumber?: string;
    estimatedDelivery?: string;
    status?: string;
  }
) {
  await requireAdmin();
  await connectDB();
  const update: Record<string, unknown> = {};
  if (input.courier !== undefined) update.courier = input.courier;
  if (input.trackingNumber !== undefined) update.trackingNumber = input.trackingNumber;
  if (input.estimatedDelivery !== undefined) update.estimatedDelivery = input.estimatedDelivery ? new Date(input.estimatedDelivery) : null;
  if (input.status !== undefined) update.status = input.status;
  await Order.findByIdAndUpdate(id, update);
  revalidatePath("/admin/orders");
  return { ok: true };
}

export type TrackedOrder = {
  orderNumber: string;
  status: string;
  courier: string | null;
  trackingNumber: string | null;
  estimatedDelivery: string | null;
  total: number;
  createdAt: string;
};

/** Public order lookup for the Track Order page. */
export async function trackOrder(
  orderNumber: string
): Promise<{ ok: boolean; order?: TrackedOrder }> {
  await connectDB();
  const doc = await Order.findOne({ orderNumber: orderNumber.trim().toUpperCase() }).lean();
  if (!doc) return { ok: false };
  return {
    ok: true,
    order: {
      orderNumber: doc.orderNumber,
      status: doc.status ?? "pending",
      courier: doc.courier ?? null,
      trackingNumber: doc.trackingNumber ?? null,
      estimatedDelivery: doc.estimatedDelivery
        ? new Date(doc.estimatedDelivery as Date).toISOString()
        : null,
      total: doc.total ?? 0,
      createdAt: new Date(doc.createdAt as Date).toISOString(),
    },
  };
}
