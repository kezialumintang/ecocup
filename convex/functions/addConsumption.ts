import { mutationGeneric } from "convex/server";
import { v } from "convex/values";
import { checkBadgesImpl } from "./checkBadges";

const PLASTIC_PER_CUP_GRAMS = 10;
const CO2_PER_PLASTIC_GRAM = 6;
const BASE_POINTS = 10;
const TUMBLER_BONUS = 20;

export default mutationGeneric({
  args: {
    userId: v.string(),
    amount: v.number(),
    usingTumbler: v.boolean(),
    notes: v.nullable(v.string()),
  },
  handler: async (
    ctx: { db: any },
    args: { userId: string; amount: number; usingTumbler: boolean; notes: string | null }
  ) => {
    const { userId, amount, usingTumbler, notes } = args;

    if (amount <= 0 || Number.isNaN(amount)) {
      throw new Error("Jumlah harus lebih besar dari 0");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("users_by_userId", (q: any) => q.eq("userId", userId))
      .unique();

    if (!user) {
      throw new Error("User tidak ditemukan");
    }

    const plasticGrams = usingTumbler ? 0 : amount * PLASTIC_PER_CUP_GRAMS;
    const co2Grams = plasticGrams * CO2_PER_PLASTIC_GRAM;
    const pointsEarned = BASE_POINTS + (usingTumbler ? TUMBLER_BONUS : 0);
    const timestamp = Date.now();

    await ctx.db.insert("consumptions", {
      userId,
      timestamp,
      amount,
      usingTumbler,
      plasticGrams,
      co2Grams,
      pointsEarned,
      notes,
    });

    await ctx.db.patch(user._id, {
      totalPoints: user.totalPoints + pointsEarned,
      totalPlasticGrams: user.totalPlasticGrams + plasticGrams,
      totalCO2Grams: user.totalCO2Grams + co2Grams,
    });

    await checkBadgesImpl({ db: ctx.db }, userId);

    return {
      success: true,
      message: "Konsumsi berhasil ditambahkan",
      payload: { plasticGrams, co2Grams, pointsEarned },
    };
  },
});
