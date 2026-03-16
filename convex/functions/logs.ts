import { mutation, query } from "../_generated/server";
import { v } from "convex/values";

// Query: Mengambil riwayat kopi berdasarkan User ID
export const getUserLogs = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("logs")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc") // Urutkan dari yang terbaru
      .collect();
  },
});

// Mutation: Menambah log kopi baru ke database
export const addLog = mutation({
  args: {
    userId: v.string(),
    quantity: v.number(),
    packaging: v.string(),
    plastic_grams: v.number(),
    carbon_grams: v.number(),
    earnedPoints: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("logs", {
      userId: args.userId,
      quantity: args.quantity,
      packaging: args.packaging,
      plastic_grams: args.plastic_grams,
      carbon_grams: args.carbon_grams,
      earnedPoints: args.earnedPoints,
      date: new Date().toISOString(),
    });
  },
});
