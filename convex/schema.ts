import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  logs: defineTable({
    userId: v.string(), // ID pengguna
    quantity: v.number(), // Jumlah gelas
    packaging: v.string(), // 'plastic', 'paper', 'tumbler', 'none'
    plastic_grams: v.number(),
    carbon_grams: v.number(),
    earnedPoints: v.number(),
    date: v.string(), // Waktu pencatatan
  }).index("by_user", ["userId"]),
});