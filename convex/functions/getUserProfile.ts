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

    const userBadges = await ctx.db
      .query("user_badges")
      .withIndex("user_badges_by_userId", (q: any) => q.eq("userId", userId))
      .collect();

    const badgeIds = userBadges.map((ub: any) => ub.badgeId);

    const allBadges = await ctx.db.query("badges").collect();
    const badges = allBadges.filter((badge: any) => badgeIds.includes(badge._id));

    return { user, badges };
  },
});
