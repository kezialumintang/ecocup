import { queryGeneric } from "convex/server";
import { v } from "convex/values";

export default queryGeneric({
  args: {
    userId: v.string(),
  },
  handler: async (ctx: { db: any }, args: { userId: string }) => {
    const { userId } = args;

    const user = await ctx.db
      .query("users")
      .withIndex("users_by_userId", (q: any) => q.eq("userId", userId))
      .unique();

    if (!user) {
      throw new Error("User tidak ditemukan");
    }

    const last7Days = Date.now() - 7 * 24 * 60 * 60 * 1000;

    const consumptionList = await ctx.db
      .query("consumptions")
      .withIndex("consumptions_by_userId", (q: any) => q.eq("userId", userId))
      .collect();

    const recentConsumptions = consumptionList
      .filter((item: any) => item.timestamp >= last7Days)
      .sort((a: any, b: any) => b.timestamp - a.timestamp);

    const weeklyPlastic = recentConsumptions.reduce(
      (sum: number, item: any) => sum + item.plasticGrams,
      0
    );
    const weeklyCO2 = recentConsumptions.reduce((sum: number, item: any) => sum + item.co2Grams, 0);
    const weeklyPoints = recentConsumptions.reduce(
      (sum: number, item: any) => sum + item.pointsEarned,
      0
    );

    return {
      user,
      weeklyPlastic,
      weeklyCO2,
      weeklyPoints,
      recentConsumptions,
    };
  },
});
