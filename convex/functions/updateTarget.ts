import { mutationGeneric } from "convex/server";
import { v } from "convex/values";

export default mutationGeneric({
  args: {
    userId: v.string(),
    weeklyPlasticGoal: v.number(),
    weeklyCO2Goal: v.number(),
  },
  handler: async (
    ctx: { db: any },
    args: { userId: string; weeklyPlasticGoal: number; weeklyCO2Goal: number }
  ) => {
    const { userId, weeklyPlasticGoal, weeklyCO2Goal } = args;

    if (weeklyPlasticGoal < 0 || weeklyCO2Goal < 0) {
      throw new Error("Goal tidak boleh negatif");
    }

    const existingTarget = await ctx.db
      .query("targets")
      .withIndex("targets_by_userId", (q: any) => q.eq("userId", userId))
      .unique();

    const payload = {
      userId,
      weeklyPlasticGoal,
      weeklyCO2Goal,
      updatedAt: Date.now(),
    };

    if (existingTarget) {
      await ctx.db.patch(existingTarget._id, payload);
    } else {
      await ctx.db.insert("targets", payload);
    }

    return {
      success: true,
      message: "Target berhasil diperbarui",
    };
  },
});
