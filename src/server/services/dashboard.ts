import { connectDB } from "../db/connect";
import { Product } from "../models/Product";
import { Order } from "../models/Order";
import { Customer } from "../models/Customer";
import { Review } from "../models/Review";
import { toOrder } from "../mappers";
import type { Order as OrderType } from "@/types";

export type DashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  pendingReviews: number;
  recentOrders: OrderType[];
  topProducts: { id: string; name: string; price: number; stock: number; reviewCount: number }[];
};

export async function getDashboardStats(): Promise<DashboardStats> {
  await connectDB();

  const [revenueAgg, totalOrders, totalProducts, totalCustomers, pendingReviews] =
    await Promise.all([
      Order.aggregate<{ _id: null; sum: number }>([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, sum: { $sum: "$total" } } },
      ]),
      Order.countDocuments({}),
      Product.countDocuments({}),
      Customer.countDocuments({}),
      Review.countDocuments({ status: "pending" }),
    ]);

  const recentDocs = await Order.find({}).sort({ createdAt: -1 }).limit(5).lean();
  const topDocs = await Product.find({})
    .sort({ reviewCount: -1 })
    .limit(5)
    .lean();

  return {
    totalRevenue: revenueAgg[0]?.sum ?? 0,
    totalOrders,
    totalProducts,
    totalCustomers,
    pendingReviews,
    recentOrders: recentDocs.map(toOrder),
    topProducts: topDocs.map((d) => ({
      id: String(d._id),
      name: d.name,
      price: d.price,
      stock: d.stock ?? 0,
      reviewCount: d.reviewCount ?? 0,
    })),
  };
}
